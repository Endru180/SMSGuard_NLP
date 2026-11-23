# SMS-Guard demo backend

FastAPI app that serves the demo with the real project code (`src/`) and the experiment results (`results/`).

```powershell
# from the repo root, with the virtual environment active
python -m pip install -r backend/requirements.txt
cd backend
python -m uvicorn main:app --port 8000
```

Then start the frontend (`cd frontend`, `npm install`, `npm run dev`) and open http://localhost:5173.

Endpoints: `POST /api/classify`, `/api/compare`, `/api/obfuscate`, `/api/lab`; `GET /api/results`, `/api/errors`.

Two TF-IDF + LR models are used: `models/tfidf_lr.joblib` (trained on normalized text, the "with normalizer" system) and
`models/tfidf_lr_raw.joblib` (trained on clean text only, the "without normalizer" system). Both are created by `python src/train_final.py`.
IndoBERT is not served here because it needs a GPU; its results are shown on the Data & Results page.
