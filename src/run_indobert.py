"""Fine-tune IndoBERT and evaluate it with the same runner as TF-IDF+LR.

Run from the repo root (a GPU is needed for all folds):
    python src/run_indobert.py              # all 5 folds (~10 fine-tunings)
    python src/run_indobert.py --folds 0    # quick trial on fold 0 only

Per fold we fine-tune twice: once on clean text ("without normalizer") and once on
normalized text ("with normalizer"). Finished folds are saved to results/ and skipped
on re-run, so a Colab disconnect does not lose work.

This file only defines the model. The folds, clean and level 1–4 test sets, and the
metrics are handled by run_experiment (see experiment.py).
"""
# =============== STEP 1: Defining the dependencies ===============
import argparse
import random
import time

import numpy as np
import torch
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
    get_linear_schedule_with_warmup,
)

try:
    from .experiment import LABELS, run_experiment
except ImportError:
    from experiment import LABELS, run_experiment

MODEL_NAME = "indobenchmark/indobert-base-p1"  # IndoBERT (IndoNLU, Wilie et al.)
# MAX_LEN: SMS longer than 128 tokens are cut. BATCH_SIZE: SMS per training step.
# EPOCHS: full passes over the training data. LR: learning rate. SEED: fixed random seed.
# Not tuned: standard BERT fine-tuning values (lr 2e-5 to 5e-5, batch 16 or 32, 2-4 epochs).
MAX_LEN, BATCH_SIZE, EPOCHS, LR, SEED = 128, 16, 4, 2e-5, 42

# =============== STEP 2: Fix the random seed (reproducibility) ===============
def _set_seed(seed):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)

# =============== STEP 3: Split the SMS into batches and tokenize them ===============
def _batches(tok, texts, labels=None, shuffle=False, bs=BATCH_SIZE, device="cpu"):
    order = np.random.permutation(len(texts)) if shuffle else np.arange(len(texts))
    for i in range(0, len(order), bs):
        idx = order[i : i + bs]
        enc = tok(
            [texts[j] for j in idx],
            truncation=True,
            max_length=MAX_LEN,
            padding=True,
            return_tensors="pt",
        ).to(device)
        if labels is not None:
            enc["labels"] = torch.tensor([labels[j] for j in idx], device=device)
        yield enc

# =============== STEP 4: Defining the main model ===============
def make_fit_predict(model_name=MODEL_NAME, epochs=EPOCHS, lr=LR):
    def fit_predict(train_texts, train_labels, test_sets):
        _set_seed(SEED) # Lock the seed
        device = "cuda" if torch.cuda.is_available() else "cpu" # Pick GPU/CPU
        tok = AutoTokenizer.from_pretrained(model_name) # Tokenizer
        model = AutoModelForSequenceClassification.from_pretrained(
            model_name, num_labels=len(LABELS) # Loading the model
        ).to(device)
        y = [LABELS.index(l) for l in train_labels] # Convert labels to numbers

        steps = epochs * ((len(train_texts) + BATCH_SIZE - 1) // BATCH_SIZE) # Calculate the number of steps
        opt = torch.optim.AdamW(model.parameters(), lr=lr, weight_decay=0.01) # Optimizer
        sched = get_linear_schedule_with_warmup(opt, int(0.1 * steps), steps) # Schedule the learning rate
        scaler = torch.amp.GradScaler(enabled=(device == "cuda")) # Scaler

        # --- Training: epoch -> batch -> (predict, compute loss, compute gradients, update weights) ---
        t0 = time.time()
        model.train() # training mode: dropout is on
        for ep in range(epochs):
            total = 0.0
            for batch in _batches(tok, train_texts, y, shuffle=True, device=device):
                with torch.autocast(
                    device_type=device, dtype=torch.float16, enabled=(device == "cuda")
                ):
                    loss = model(**batch).loss

                # Order matters: clear old gradients, backpropagate, undo the fp16 scaling,
                # clip huge gradients (stability), then update weights and learning rate.
                opt.zero_grad()
                scaler.scale(loss).backward()
                scaler.unscale_(opt)
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
                scaler.step(opt)
                scaler.update()
                sched.step()
                total += loss.item()
            # Average loss per batch; it should fall every epoch. (Divides by 57.06 instead of the
            # real 58 batches, so the printed value is ~1.6% high. Display only, not training.)
            print(
                f"    epoch {ep + 1}/{epochs}  train loss {total / (len(train_texts) / BATCH_SIZE):.4f}"
                f"  ({time.time() - t0:.0f}s)"
            )

        # --- Prediction: evaluation mode (dropout off), no gradients, original SMS order ---
        model.eval()
        out = {}
        with torch.no_grad():
            for name, texts in test_sets.items():
                preds = []
                # shuffle stays False: predictions must stay in the same order as the SMS,
                # because run_experiment matches them to the rows by position.
                for batch in _batches(tok, texts, device=device, bs=64):
                    preds += model(**batch).logits.argmax(-1).tolist()
                out[name] = [LABELS[i] for i in preds]
        # Free GPU memory: 10 fine-tunings per run would otherwise fill the GPU.
        # The weights are not saved, so they are lost after each run.
        del model, opt
        if device == "cuda":
            torch.cuda.empty_cache()
        return out

    return fit_predict

# =============== STEP 5: Run the model ===============
if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--folds", type=int, nargs="*", default=None, help="e.g. --folds 0")
    ap.add_argument("--model", default=MODEL_NAME)
    ap.add_argument("--epochs", type=int, default=EPOCHS)
    a = ap.parse_args()
    run_experiment(make_fit_predict(a.model, a.epochs), "indobert", only_folds=a.folds)
