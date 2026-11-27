"""SMS-Guard demo API.

Run from the repo root or from backend/:
    pip install -r requirements.txt   (plus: fastapi uvicorn)
    uvicorn main:app --reload --port 8000        (inside backend/)

Everything here uses the real project code in src/:
  - SMSClassifier       -> TF-IDF + Logistic Regression (two models: with / without normalizer)
  - SMSObfuscator       -> the synthetic obfuscation generator (levels 1-4)
  - results/*.csv       -> experiment results shown on the "Data & Results" page
"""
import difflib
import math
import re
import sys
import time
from pathlib import Path

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from src.inference import SMSClassifier  # noqa: E402
from src.obfuscation import OBFUSCATION_LEVELS, SMSObfuscator  # noqa: E402

app = FastAPI(title="SMS-Guard demo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# The model was trained on Indonesian label names; the UI uses English names.
LABEL_MAP = {"normal": "normal", "penipuan": "fraud", "promo": "promotion"}
LABEL_DISPLAY = {"normal": "Normal", "fraud": "Fraud", "promotion": "Promotion"}
MODEL_NAMES = {"baseline", "tfidf_lr"}  # only TF-IDF + LR runs in the demo (IndoBERT needs a GPU)
PLACEHOLDER_RE = re.compile(r"__[a-z][a-z0-9_]*__")

# "with normalizer" system = model trained on normalized text; "without" = trained on clean_text only.
CLF_WITH = SMSClassifier(normalize=True)
CLF_WITHOUT = SMSClassifier(normalize=False)


# ---------------------------------------------------------------- helpers
def _json_value(x):
    if x is None or (isinstance(x, float) and math.isnan(x)):
        return None
    return round(float(x), 4)


def mask_numbers(text: str) -> str:
    """Hide phone-like and long digit sequences before showing real dataset messages."""
    return re.sub(r"\d[\d\s\-\.]{5,}\d", "[number hidden]", text)


def token_changes(before: str, after: str):
    """Token-level diff between clean_text output and the normalizer output."""
    a, b = before.split(), after.split()
    changes = []
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
        if tag in ("replace", "delete", "insert"):
            changes.append({
                "type": "normalization",
                "from": " ".join(a[i1:i2]),
                "to": " ".join(b[j1:j2]),
            })
    return changes


def check_model(model: str):
    if model not in MODEL_NAMES:
        raise HTTPException(status_code=422, detail={
            "code": "MODEL_NOT_AVAILABLE",
            "message": "Only the TF-IDF + Logistic Regression model runs in the demo.",
        })


# ---------------------------------------------------------------- results (from results/*.csv)
def build_results():
    rows = []
    order = {"clean": 0, "L1": 1, "L2": 2, "L3": 3, "L4": 4}
    for key, name in (("tfidf_lr", "TF-IDF + LR"), ("indobert", "IndoBERT")):
        path = ROOT / "results" / f"{key}_summary.csv"
        if not path.exists():
            continue
        df = pd.read_csv(path)
        for r in df.itertuples():
            rows.append({
                "model": name,
                "normalization": "on" if r.normalizer else "off",
                "test_set": r.test_set,
                "macro_f1": _json_value(r.macro_f1),
                "fraud_recall": _json_value(r.fraud_recall),
                "delta_f1": _json_value(r.delta_f1),
                "asr": _json_value(r.asr),
                "status": "final",
            })
    model_order = {"TF-IDF + LR": 0, "IndoBERT": 1}
    rows.sort(key=lambda x: (model_order[x["model"]], x["normalization"], order.get(x["test_set"], 9)))
    return rows


def build_errors(limit: int = 12):
    """Fraud messages that were NOT detected on clean text (the most expensive mistake)."""
    path = ROOT / "results" / "error_analysis_clean.csv"
    if not path.exists():
        return []
    df = pd.read_csv(path)
    df = df[df["label"] == "penipuan"]
    out = []
    for r in df.itertuples():
        wrong_tfidf = r.tfidf_pred != "penipuan"
        wrong_bert = r.indobert_pred != "penipuan"
        if not (wrong_tfidf or wrong_bert):
            continue
        if wrong_tfidf and wrong_bert:
            who, pred = "Missed by both models", r.tfidf_pred
        elif wrong_tfidf:
            who, pred = "Missed by TF-IDF only", r.tfidf_pred
        else:
            who, pred = "Missed by IndoBERT only", r.indobert_pred
        text = mask_numbers(str(r.text))
        out.append({
            "true_label": "fraud",
            "predicted_label": LABEL_MAP.get(pred, pred),
            "text": text if len(text) <= 240 else text[:237] + "...",
            "pattern_category": who,
        })
    return out[:limit]


@app.get("/api/results")
def get_results():
    return build_results()


@app.get("/api/errors")
def get_errors():
    return build_errors()


@app.get("/api/examples")
def get_examples():
    return []


# ---------------------------------------------------------------- classification
class ClassifyRequest(BaseModel):
    text: str
    model: str = "baseline"
    normalize: bool = True


class ObfuscateRequest(BaseModel):
    text: str
    level: int = 1
    seed: int = 42


class LabRequest(BaseModel):
    text: str
    level: int = 1
    seed: int = 42
    model: str = "baseline"


class CompareRequest(BaseModel):
    text: str
    model: str = "baseline"


def classify_text(text: str, model: str, normalize: bool):
    start = time.time()
    check_model(model)

    text = text.strip()
    if not text:
        raise HTTPException(status_code=400, detail={"code": "EMPTY_TEXT", "message": "Text must not be empty."})
    truncated = False
    if len(text) > 500:
        text, truncated = text[:500], True

    clf = CLF_WITH if normalize else CLF_WITHOUT
    pred = clf.predict(text)
    probs = {LABEL_MAP[k]: round(v, 4) for k, v in pred["probabilities"].items()}
    label = LABEL_MAP[pred["label"]]
    top = max(probs.values())

    normalization = {
        "applied": normalize,
        "original": text,
        "normalized": text,
        "changes": [],
        "preserved_numeric_tokens": [],
    }
    if normalize:
        cleaned = clf.clean(text)
        normalization.update({
            "normalized": pred["model_input"],
            "changes": token_changes(cleaned, pred["model_input"]),
            "preserved_numeric_tokens": PLACEHOLDER_RE.findall(pred["model_input"]),
        })

    return {
        "label": label,
        "label_display": LABEL_DISPLAY[label],
        "confidence_bin": "High" if top > 0.85 else "Medium" if top >= 0.60 else "Low",
        "probabilities": probs,
        "low_confidence": top < 0.60,
        "model_used": "tfidf_lr",
        "truncated": truncated,
        "normalization": normalization,
        "latency_ms": int((time.time() - start) * 1000),
    }


@app.post("/api/classify")
def classify(req: ClassifyRequest):
    return classify_text(req.text, req.model, req.normalize)


@app.post("/api/compare")
def compare(req: CompareRequest):
    off = classify_text(req.text, req.model, False)
    on = classify_text(req.text, req.model, True)
    return {"normalize_off": off, "normalize_on": on, "label_changed": off["label"] != on["label"]}


# ---------------------------------------------------------------- obfuscation lab
def obfuscate_text(text: str, level: int, seed: int):
    if level not in OBFUSCATION_LEVELS:
        raise HTTPException(status_code=422, detail={
            "code": "INVALID_LEVEL",
            "message": f"Level must be one of {list(OBFUSCATION_LEVELS)}.",
        })
    text = text.strip()
    if not text:
        raise HTTPException(status_code=400, detail={"code": "EMPTY_TEXT", "message": "Text must not be empty."})
    obfuscated = SMSObfuscator(seed=seed).obfuscate_level(text[:500], level=level)
    return {"obfuscated": obfuscated, "level": level, "seed": seed}


@app.post("/api/obfuscate")
def obfuscate(req: ObfuscateRequest):
    return obfuscate_text(req.text, req.level, req.seed)


@app.post("/api/lab")
def lab(req: LabRequest):
    # 1. original message, system without normalizer
    clean_res = classify_text(req.text, req.model, False)
    # 2. disguised message, system without normalizer
    obf = obfuscate_text(req.text, req.level, req.seed)
    no_norm = classify_text(obf["obfuscated"], req.model, False)
    # 3. disguised message, system with normalizer
    with_norm = classify_text(obf["obfuscated"], req.model, True)

    return {
        "clean": clean_res,
        "obfuscated_without_normalization": no_norm,
        "obfuscated_with_normalization": with_norm,
        "evasion_succeeded": clean_res["label"] == "fraud" and no_norm["label"] != "fraud",
        "guard_recovered": no_norm["label"] != "fraud" and with_norm["label"] == "fraud",
    }
