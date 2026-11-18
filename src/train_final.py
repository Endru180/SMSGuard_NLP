"""Train the final TF-IDF + Logistic Regression model on ALL labelled SMS and save it.

Run from the repo root:
    python src/train_final.py

This model is meant for the web app. It is NOT evaluated here: it is trained on every
SMS, so it has no held-out score. The scores reported in the paper/slides come from the
5-fold cross-validation (run_tfidf.py / experiment.py), which uses the same settings.

The model is trained on NORMALIZED text (the "with normalizer" system). At prediction
time the app must therefore apply the same two steps first: clean_text, then
SMSNormalizer. inference.py does this for you.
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
    from .fixed_generator import SMSNormalizer
except ImportError:
    from fixed_generator import SMSNormalizer

FOLDS_PATH = "dataset/folds.csv"
OUT_DIR = Path("models")


def main():
    df = pd.read_csv(FOLDS_PATH)
    norm = SMSNormalizer()
    # text_clean is the output of preprocess.clean_text; normalize it the same way
    # run_experiment does for the "with normalizer" system.
    texts = df["text_clean"].apply(norm.normalize).tolist()
    labels = df["label"].tolist()

    # Same settings as run_tfidf.py. If you change one, change the other too,
    # otherwise the app would use a different model than the one that was evaluated.
    model = make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True),
        LogisticRegression(max_iter=1000, random_state=42),
    )
    model.fit(texts, labels)

    OUT_DIR.mkdir(exist_ok=True)
    joblib.dump(model, OUT_DIR / "tfidf_lr.joblib")
    meta = {
        "model": "tfidf_lr",
        "trained_on": "text_norm (clean_text + SMSNormalizer)",
        "n_train": len(texts),
        "classes": [str(c) for c in model.classes_],
        "scikit_learn_version": sklearn.__version__,
    }
    (OUT_DIR / "tfidf_lr_meta.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"saved {OUT_DIR / 'tfidf_lr.joblib'}  ({len(texts)} SMS, classes {meta['classes']})")


if __name__ == "__main__":
    main()
