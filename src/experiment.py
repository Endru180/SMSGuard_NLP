"""Model-agnostic experiment runner for SMS-Guard.

A "model" is any function: fit_predict(train_texts, train_labels, test_sets) ->
{test_set_name: predictions}. TF-IDF+LR and IndoBERT use the same runner, so they
are evaluated with identical folds, test sets and metrics.

Per fold and model, two systems are evaluated:
  without normalizer: train on clean text; test on clean and raw obfuscated text
  with normalizer:    train on normalized text; test on normalized clean/obfuscated text

Metrics: macro-F1, Fraud Recall, ΔF1 (clean − obfuscated macro-F1) and ASR (share of
correctly detected fraud SMS that escape after obfuscation). Results are written to results/.

Usage: run from the repo root via run_tfidf.py or run_indobert.py (see notebooks/04_modelling_colab.ipynb).
"""
import hashlib
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, f1_score, recall_score

try:
    from .obfuscation import OBFUSCATION_LEVELS, SMSNormalizer
except ImportError:
    from obfuscation import OBFUSCATION_LEVELS, SMSNormalizer

FRAUD = "penipuan" # label value that marks a fraud SMS
LABELS = ["normal", "penipuan", "promo"] # class order used when averaging F1
LEVELS = OBFUSCATION_LEVELS  # Level 4 is the all-word stress test.


def _validate_testset(folds, obf):
    """Require one correctly labelled variant per original SMS and level."""
    required = {"original_idx", "level", "text_obfuscated", "label"}
    missing = required - set(obf.columns)
    if missing:
        raise ValueError(f"Test set is missing columns: {sorted(missing)}")
    for level in LEVELS:
        variants = obf[obf["level"] == level]
        if (variants["original_idx"].duplicated().any()
                or set(variants["original_idx"]) != set(folds.index)):
            raise ValueError(
                f"Level {level} must contain exactly one variant per original SMS. "
                "Regenerate the test set: python -m src.generate_testset"
            )
        labels = variants.set_index("original_idx")["label"].reindex(folds.index)
        if not labels.equals(folds["label"]):
            raise ValueError(f"Level {level} labels do not match the folds dataset.")


def _input_signature(folds_path, test_path):
    """Invalidate saved folds when data, normalization, or evaluation changes."""
    digest = hashlib.sha256()
    for path in (
        folds_path, test_path, __file__,
        Path(__file__).with_name("obfuscation.py"),
        Path(__file__).with_name("preprocess.py"),
    ):
        contents = Path(path).read_bytes()
        digest.update(len(contents).to_bytes(8, "big"))
        digest.update(contents)
    return digest.hexdigest()

def _scores(y_true, y_pred):
    return {
        "macro_f1": f1_score(
            y_true, y_pred, labels=LABELS, average="macro", zero_division=0
        ), # macro = unweighted mean of per-class F1, so small classes count equally
        "fraud_recall": recall_score(
            y_true, y_pred, labels=[FRAUD], average="macro", zero_division=0
        ), # Recall of the fraud class only: share of real fraud SMS that the model catches
        "accuracy": accuracy_score(y_true, y_pred), 
    }

def _prediction_rows(model_name, with_norm, fold, test_set, idx, y_true, y_pred):
    return [
        {"model": model_name, "normalizer": with_norm, "fold": fold, "test_set": test_set,
         "original_idx": i, "label": t, "pred": p}
        for i, t, p in zip(idx, y_true, y_pred)
    ]


def run_experiment(
    fit_predict, # model function: fit_predict(train_texts, train_labels, test_sets) -> {test_set_name: predictions}
    model_name, # label used in result file names and the "model" column, e.g. "tfidf_lr"
    folds_path="dataset/folds.csv",
    test_path="dataset/obfuscated_testset.csv",
    out_dir="results", 
    only_folds=None, # None = all folds; e.g. [0] for a quick trial run
    resume=True, # Allow resume feature so that we do not have to start all over again from zero
):
    # =============== STEP 1: Load data and normalize all texts once ===============
    folds = pd.read_csv(folds_path) 
    obf = pd.read_csv(test_path) 
    _validate_testset(folds, obf)
    signature = _input_signature(folds_path, test_path)
    norm = SMSNormalizer() 
    # Normalize every text once up front; each fold then reuses the result.
    folds["text_norm"] = folds["text_clean"].apply(norm.normalize) 
    obf["text_obf_norm"] = obf["text_obfuscated"].apply(norm.normalize) 

    # =============== STEP 2: Create the results folder and the list that collects result rows ===============
    out = Path(out_dir) 
    out.mkdir(parents=True, exist_ok=True) # do not fail if the folder already exists
    rows = [] # one result dict per (fold, system, test set)
    pred_rows = [] # one prediction row per (fold, system, test set, SMS)

    # =============== STEP 3: Loop over folds (each fold is held out once for validation) ===============
    for k in (only_folds if only_folds is not None else sorted(folds["fold"].unique())):
        part = out / f"{model_name}_fold{k}.csv" # one result file per fold, so an interrupted run can resume
        preds_part = out / f"{model_name}_preds_fold{k}.csv" # the predictions of this fold (saved before "part", see STEP 5.3)
        signature_part = out / f"{model_name}_fold{k}.sha256"
        if (resume and part.exists() and preds_part.exists()
                and signature_part.exists() and signature_part.read_text() == signature):
            rows.extend(pd.read_csv(part).to_dict("records")) # extend (not append): rows must stay a flat list of dicts for pd.DataFrame
            pred_rows.extend(pd.read_csv(preds_part).to_dict("records"))
            print(f"[{model_name}] fold {k} loaded from {part.name} (skipped)") 
            continue 

        # =============== STEP 4: Split into training and validation folds ===============
        fold_rows = [] # result rows of this fold only ("rows" collects all folds)
        fold_preds = [] # prediction rows of this fold only
        # fold k is held out for validation; the other folds train the model
        train = folds[folds["fold"] != k] 
        val = folds[folds["fold"] == k] 

        obf_val = obf[obf["original_idx"].isin(val.index)] # Keep only obfuscated versions of validation-fold messages. Otherwise the model would be tested on variants of SMS it was trained on (data leakage)

        # =============== STEP 5: Evaluate two systems per fold (without / with normalizer) ===============
        for with_norm in (False, True): # False first (without normalizer), then True (with normalizer)
            # pick normalized or raw text, depending on the system
            tcol = "text_norm" if with_norm else "text_clean" 
            ocol = "text_obf_norm" if with_norm else "text_obfuscated" 

            test_sets = {"clean": list(val[tcol])} # Clean messages plus levels 1–4.
            for lv in LEVELS:
                test_sets[f"L{lv}"] = list(obf_val.loc[obf_val["level"] == lv, ocol]) # Select the pre-generated obfuscated texts of this level (created by generate_testset.py)

            preds = fit_predict(list(train[tcol]), list(train["label"]), test_sets) # Fit on the training folds, then predict every test set. Test labels are never given to the model

            # =============== STEP 5.1: On the clean dataset, how is the performance? ===============
            clean_pred = pd.Series(preds["clean"], index=val.index) # On the clean dataset (the one that has not been obfuscated yet)
            clean = _scores(val["label"], clean_pred) # Calculate the score on the clean dataset
            fold_rows.append( # record the result row for the clean test set
                {
                    "model": model_name,
                    "normalizer": with_norm,
                    "fold": k,
                    "test_set": "clean",
                    **clean,
                    "delta_f1": 0.0,
                    "asr": np.nan,
                    "n_clean_correct_fraud": np.nan,
                }
            )
            fold_preds.extend(_prediction_rows(model_name, with_norm, k, "clean", val.index, val["label"], preds["clean"]))

            # =============== STEP 5.2: Evaluate obfuscation levels 1–4 ===============
            ok_fraud = val.index[(val["label"] == FRAUD) & (clean_pred == FRAUD)] # Fraud SMS the model already detects when clean. This is the ASR denominator: SMS that were already missed are not blamed on obfuscation

            for lv in LEVELS:
                o = obf_val[obf_val["level"] == lv] # pre-generated obfuscated texts of this level
                o_pred = pd.Series(preds[f"L{lv}"], index=o["original_idx"].values) # index = original_idx so predictions map back to their source SMS
                sc = _scores(o["label"].values, o_pred.values) # Calculate the score on the obfuscated dataset
                paired = o_pred.reindex(ok_fraud) # Pair by message: take the obfuscated-text predictions of the same SMS as in ok_fraud
                flipped = int((paired != FRAUD).sum()) # detected when clean, missed after obfuscation
                fold_rows.append( # record the result row for this obfuscation level
                    {
                        "model": model_name,
                        "normalizer": with_norm,
                        "fold": k,
                        "test_set": f"L{lv}",
                        **sc,
                        "delta_f1": clean["macro_f1"] - sc["macro_f1"], # ΔF1 = macro-F1 on clean − macro-F1 on obfuscated (same system)
                        "asr": flipped / len(ok_fraud) if len(ok_fraud) else np.nan, # ASR = share of correctly detected fraud that escapes after obfuscation
                        "n_clean_correct_fraud": len(ok_fraud), # ASR denominator (see ok_fraud)
                    }
                )
                fold_preds.extend(_prediction_rows(model_name, with_norm, k, f"L{lv}", o["original_idx"].values, o["label"].values, preds[f"L{lv}"]))

        # =============== STEP 5.3: Then save the result ===============
        pd.DataFrame(fold_preds).to_csv(preds_part, index=False) # Predictions first, results second: "part" is the marker that the fold is finished
        pd.DataFrame(fold_rows).to_csv(part, index=False) # Saved only after both systems finish, so a resumed run never loads a half-done fold
        signature_part.write_text(signature)
        rows.extend(fold_rows) 
        pred_rows.extend(fold_preds)
        print(f"[{model_name}] fold {k} done")

    # =============== STEP 6: Collect the results from all folds into one file ===============
    res = pd.DataFrame(rows)
    res.to_csv(out / f"{model_name}_per_fold.csv", index=False)
    pd.DataFrame(pred_rows).to_csv(out / f"{model_name}_predictions.csv", index=False) # all folds, for precision / confusion matrix / error analysis

    # =============== STEP 7: Making the summary ===============
    # Mean and SD over the 5 folds for each (normalizer, test_set) group; "_sd" columns hold the SD
    metrics = ["macro_f1", "fraud_recall", "delta_f1", "asr"]
    g = res.groupby(["normalizer", "test_set"])[metrics]
    summary = g.mean().round(4).join(g.std().round(4), rsuffix="_sd")
    summary.to_csv(out / f"{model_name}_summary.csv")
    print(f"\n=== {model_name}: mean over folds (and SD) ===")
    print(summary.to_string())
    return res, summary
