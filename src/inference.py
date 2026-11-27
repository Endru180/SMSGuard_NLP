"""Classify one raw SMS with the saved TF-IDF + LR model (used by the web app).

    from inference import SMSClassifier
    clf = SMSClassifier()
    clf.predict("Selamat! Anda menang hadiah, klik bit.ly/xxx")

Pipeline (must match training, see train_final.py):
    raw SMS -> preprocess.clean_text -> SMSNormalizer.normalize -> TF-IDF + LR

SMSClassifier(normalize=False) loads the second model (trained on clean_text only) and skips
the normalizer: that is the "without normalizer" system of the experiments.
"""
from pathlib import Path

import joblib

try:
    from .obfuscation import SMSNormalizer
    from .preprocess import clean_text
except ImportError:
    from obfuscation import SMSNormalizer
    from preprocess import clean_text

MODELS_DIR = Path(__file__).resolve().parent.parent / "models"
DEFAULT_MODEL = MODELS_DIR / "tfidf_lr.joblib"        # trained on clean_text + SMSNormalizer
RAW_MODEL = MODELS_DIR / "tfidf_lr_raw.joblib"        # trained on clean_text only


class SMSClassifier:
    def __init__(self, model_path=None, normalize=True):
        self.use_normalizer = normalize
        if model_path is None:
            model_path = DEFAULT_MODEL if normalize else RAW_MODEL
        self.model = joblib.load(model_path)
        self.normalizer = SMSNormalizer() if normalize else None

    def clean(self, raw_text):
        """Only the preprocessing step (clean_text)."""
        return clean_text(raw_text)

    def prepare(self, raw_text):
        """Return the text exactly as the model sees it (useful to show in the demo)."""
        text = clean_text(raw_text)
        return self.normalizer.normalize(text) if self.use_normalizer else text

    def predict(self, raw_text):
        """Return {"label": ..., "probabilities": {class: prob}, "model_input": ...}."""
        text = self.prepare(raw_text)
        proba = self.model.predict_proba([text])[0]
        probs = {str(c): float(p) for c, p in zip(self.model.classes_, proba)}
        return {"label": max(probs, key=probs.get), "probabilities": probs, "model_input": text}
