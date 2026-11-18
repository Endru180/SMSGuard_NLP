"""Classify one raw SMS with the saved TF-IDF + LR model (used by the web app).

    from inference import SMSClassifier
    clf = SMSClassifier()
    clf.predict("Selamat! Anda menang hadiah, klik bit.ly/xxx")

Pipeline (must match training, see train_final.py):
    raw SMS -> preprocess.clean_text -> SMSNormalizer.normalize -> TF-IDF + LR
"""
from pathlib import Path

import joblib

try:
    from .fixed_generator import SMSNormalizer
    from .preprocess import clean_text
except ImportError:
    from fixed_generator import SMSNormalizer
    from preprocess import clean_text

DEFAULT_MODEL = Path(__file__).resolve().parent.parent / "models" / "tfidf_lr.joblib"


class SMSClassifier:
    def __init__(self, model_path=DEFAULT_MODEL):
        self.model = joblib.load(model_path)
        self.normalizer = SMSNormalizer()

    def prepare(self, raw_text):
        """Return the text exactly as the model sees it (useful to show in the demo)."""
        return self.normalizer.normalize(clean_text(raw_text))

    def predict(self, raw_text):
        """Return {"label": ..., "probabilities": {class: prob}, "model_input": ...}."""
        text = self.prepare(raw_text)
        proba = self.model.predict_proba([text])[0]
        probs = {str(c): float(p) for c, p in zip(self.model.classes_, proba)}
        return {"label": max(probs, key=probs.get), "probabilities": probs, "model_input": text}
