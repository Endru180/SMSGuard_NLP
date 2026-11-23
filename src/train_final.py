"""Train the final TF-IDF + Logistic Regression model on ALL labelled SMS and save it.

Run from the repo root:
    python src/train_final.py

This model is meant for the web app. It is NOT evaluated here: it is trained on every
SMS, so it has no held-out score. The scores reported in the paper/slides come from the
5-fold cross-validation (run_tfidf.py / experiment.py), which uses the same settings.

Two models are saved, one for each system compared in the experiments:
  tfidf_lr.joblib      trained on NORMALIZED text (clean_text + SMSNormalizer)  -> "with normalizer"
  tfidf_lr_raw.joblib  trained on clean_text only                               -> "without normalizer"
At prediction time the app must apply the same steps first. inference.py does this for you.
"""
import json
from pathlib import Path

import joblib
import pandas as pd
import sklearn
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

try:
    from .obfuscation import SMSNormalizer
except ImportError:
    from obfuscation import SMSNormalizer

FOLDS_PATH = "dataset/folds.csv"
OUT_DIR = Path("models")


def build_model():
    # Same settings as run_tfidf.py. If you change one, change the other too,
    # otherwise the app would use a different model than the one that was evaluated.
    return make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True),
        LogisticRegression(max_iter=1000, random_state=42),
    )


def save(model, name, trained_on, n_train):
    OUT_DIR.mkdir(exist_ok=True)
    joblib.dump(model, OUT_DIR / f"{name}.joblib")
    meta = {
        "model": name,
        "trained_on": trained_on,
        "n_train": n_train,
        "classes": [str(c) for c in model.classes_],
        "scikit_learn_version": sklearn.__version__,
    }
    (OUT_DIR / f"{name}_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"saved {OUT_DIR / (name + '.joblib')}  ({n_train} SMS, classes {meta['classes']})")


def main():
    df = pd.read_csv(FOLDS_PATH)
    labels = df["label"].tolist()
    norm = SMSNormalizer()

    # text_clean is the output of preprocess.clean_text.
    # "with normalizer": normalize it the same way run_experiment does.
    texts_norm = df["text_clean"].apply(norm.normalize).tolist()
    model = build_model().fit(texts_norm, labels)
    save(model, "tfidf_lr", "text_norm (clean_text + SMSNormalizer)", len(texts_norm))

    # "without normalizer": clean_text only.
    texts_raw = df["text_clean"].tolist()
    model_raw = build_model().fit(texts_raw, labels)
    save(model_raw, "tfidf_lr_raw", "text_clean (clean_text only)", len(texts_raw))


if __name__ == "__main__":
    main()
