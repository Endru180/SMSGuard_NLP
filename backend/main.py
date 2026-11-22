from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json
import time
import random
from normalizer import normalize_text
from obfuscator import obfuscate_text

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load static data
def load_json(filename):
    try:
        with open(f"../data/{filename}", "r") as f:
            return json.load(f)
    except:
        return []

@app.get("/api/results")
def get_results(): return load_json("results.json")

@app.get("/api/errors")
def get_errors(): return load_json("errors.json")

@app.get("/api/examples")
def get_examples(): return load_json("examples.json")

# --- New Endpoints ---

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

# Helper function for MOCK predictions (Until Andrew gives the real models)
def mock_classify(text: str, model: str):
    # Fake prediction logic based on keywords for now
    text_lower = text.lower()
    if "hadiah" in text_lower or "pin" in text_lower or "menang" in text_lower:
        label = "fraud"
        probs = {"normal": 0.05, "fraud": 0.90, "promotion": 0.05}
    elif "promo" in text_lower or "kuota" in text_lower or "pulsa" in text_lower:
        label = "promotion"
        probs = {"normal": 0.10, "fraud": 0.10, "promotion": 0.80}
    else:
        label = "normal"
        probs = {"normal": 0.85, "fraud": 0.05, "promotion": 0.10}
    
    return {
        "label": label,
        "label_display": label.capitalize(),
        "confidence_bin": "High" if max(probs.values()) > 0.85 else "Medium",
        "probabilities": probs,
        "low_confidence": max(probs.values()) < 0.60,
        "model_used": model
    }

@app.post("/api/classify")
def classify(req: ClassifyRequest):
    start_time = time.time()
    
    truncated = False
    text = req.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail={"code": "EMPTY_TEXT", "message": "Text must not be empty."})
    if len(text) > 500:
        text = text[:500]
        truncated = True

    norm_result = {"applied": False, "original": text, "normalized": text, "changes": [], "preserved_numeric_tokens": []}
    
    if req.normalize:
        norm_data = normalize_text(text)
        norm_result.update({
            "applied": True,
            "normalized": norm_data["normalized"],
            "changes": norm_data["changes"],
            "preserved_numeric_tokens": norm_data["preserved_numeric_tokens"]
        })
        text_to_classify = norm_data["normalized"]
    else:
        text_to_classify = text

    prediction = mock_classify(text_to_classify, req.model)
    
    latency = int((time.time() - start_time) * 1000)
    
    return {
        **prediction,
        "truncated": truncated,
        "normalization": norm_result,
        "latency_ms": latency
    }

@app.post("/api/obfuscate")
def obfuscate(req: ObfuscateRequest):
    if req.level not in [1, 2, 3]:
        raise HTTPException(status_code=422, detail={"code": "INVALID_LEVEL", "message": "Level must be 1, 2, or 3."})
    return obfuscate_text(req.text, req.level, req.seed)

@app.post("/api/lab")
def lab(req: LabRequest):
    # 1. Clean prediction
    clean_res = classify(ClassifyRequest(text=req.text, model=req.model, normalize=False))
    
    # 2. Obfuscated without normalization
    obf_data = obfuscate_text(req.text, req.level, req.seed)
    obf_no_norm = classify(ClassifyRequest(text=obf_data["obfuscated"], model=req.model, normalize=False))
    
    # 3. Obfuscated with normalization
    obf_with_norm = classify(ClassifyRequest(text=obf_data["obfuscated"], model=req.model, normalize=True))

    evasion_succeeded = clean_res["label"] == "fraud" and obf_no_norm["label"] != "fraud"
    guard_recovered = obf_no_norm["label"] != "fraud" and obf_with_norm["label"] == "fraud"

    return {
        "clean": clean_res,
        "obfuscated_without_normalization": obf_no_norm,
        "obfuscated_with_normalization": obf_with_norm,
        "evasion_succeeded": evasion_succeeded,
        "guard_recovered": guard_recovered
    }
class CompareRequest(BaseModel):
    text: str
    model: str = "baseline"

@app.post("/api/compare")
def compare(req: CompareRequest):
    # classify without normalization
    res_off = classify(ClassifyRequest(text=req.text, model=req.model, normalize=False))
    # classify with normalization
    res_on = classify(ClassifyRequest(text=req.text, model=req.model, normalize=True))
    
    return {
        "normalize_off": res_off,
        "normalize_on": res_on,
        "label_changed": res_off["label"] != res_on["label"]
    }