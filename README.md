# SMS-Guard

Final project for Natural Language Processing (COMP6885001), BINUS Global Class.

SMS-Guard classifies Indonesian SMS as **Normal**, **Fraud** or **Promotion**, and is built to keep working when scammers disguise words (for example `gr4tis`, `g r a t i s`, `s.c.a.m`, `gratiiis`).

## What is in this project

- A rule-based **normalizer** (`SMSNormalizer` in `src/obfuscation.py`) that undoes common disguises before classification.
- A synthetic **obfuscation generator** with four levels, used to build the test set.
- Two classifiers: **TF-IDF + Logistic Regression** and **IndoBERT**.
- Four systems per model: with or without the normalizer, evaluated on clean text and on levels 1 to 4.
- A **web demo** (FastAPI backend, React frontend) that shows the same message with and without the normalizer.

## Pipeline

```
raw SMS -> clean_text -> [SMSNormalizer] -> TF-IDF + LR  or  IndoBERT -> Normal / Fraud / Promotion
```

- `clean_text` (`src/preprocess.py`) lowercases and replaces PINs, phone numbers, cash amounts and links with typed tokens such as `__pin__`. It does not decode disguises.
- `SMSNormalizer` joins spaced letters, removes separators, decodes symbols and leetspeak, shortens repeated letters and merges split words. It rebuilds words from a list of 49 suspicious keywords, so words outside that list are only partly decoded.
- Models "without normalizer" are trained and tested on clean text. Models "with normalizer" are trained on normalized text and tested on normalized text.

## Obfuscation levels

| Level | What is disguised |
|---|---|
| L1 | Words that contain a keyword from the 49-word list: some letters replaced by symbols or digits (`gr4tis`) |
| L2 | Same words: separators between letters, some repeated letters (`g.r.a.t.i.s`) |
| L3 | Same words: heavy symbol substitution, repeated letters, mixed case and spaces between letters (`G r 4 T i s`) |
| L4 | Every word, including short ones, each with a randomly chosen strategy (symbols, separators, spacing or repetition) |

The test set has 4 x 1,142 = 4,568 messages (seed 42).

## Setup of the experiment

- Dataset: Dataset SMS Spam by Yudi Wibisono (blog post, 5 August 2018), hosted as a [GitHub Gist](https://gist.github.com/agtbaskara/a1a7017027cc1df9d35cf06e1e5575b7) by agtbaskara. Published by the author under a Creative Commons licence (the post does not name a specific variant). 1,143 messages, 1 exact duplicate removed (1,142). Classes: 568 normal, 335 fraud, 239 promotion.
- Data licence note: the files in `dataset/` that are derived from it (cleaned data, folds, obfuscated test set) are shared for this non-commercial course project. If you reuse them, please credit the original author and follow the licence in his blog post.
- 5-fold `StratifiedGroupKFold`, grouped by message template, so near-identical messages never appear in both train and test.
- Metrics: macro-F1, fraud recall, ΔF1 (drop in macro-F1 against clean text) and ASR (attack success rate: share of fraud messages caught on clean text that slip through after disguise).
- Targets: ΔF1 < 0.05, ASR <= 0.10, macro-F1 >= 0.75, fraud recall >= 0.85.
- One random seed, no hyperparameter tuning.

## Results (mean over 5 folds)

Clean text:

| Model | Macro-F1 | Fraud recall |
|---|---|---|
| TF-IDF + LR | 0.928 | 0.922 |
| IndoBERT | 0.949 | 0.940 |

Level 4, the hardest case:

| Model | Normalizer | Macro-F1 | Fraud recall | ΔF1 | ASR |
|---|---|---|---|---|---|
| TF-IDF + LR | without | 0.777 | 0.800 | 0.151 | 0.153 |
| TF-IDF + LR | with | 0.893 | 0.905 | 0.036 | 0.029 |
| IndoBERT | without | 0.522 | 0.612 | 0.427 | 0.351 |
| IndoBERT | with | 0.860 | 0.952 | 0.090 | 0.006 |

Levels 1 to 3 barely hurt either model (ΔF1 about 0.01 or less without the normalizer), so the normalizer matters mostly at level 4. At level 4 the normalizer lifts IndoBERT from 0.522 to 0.860 macro-F1 (ASR 0.006), but its ΔF1 (0.090) stays above the 0.05 target. The full tables are in `results/*_summary.csv`, and the per-message predictions in `results/*_predictions.csv`.

How well the normalizer restores the original text (`results/normalizer_recovery.csv`):

| Level | Exact recovery | Token recovery |
|---|---|---|
| L1 | 0.711 | 0.982 |
| L2 | 0.773 | 0.985 |
| L3 | 0.206 | 0.941 |
| L4 | 0.002 | 0.435 |

At level 4 almost no message is restored exactly, but the keywords that decide the label are often recovered, which is why classification improves.

## Limitations

- The test set is synthetic and made by our own generator. Results show robustness to these disguises, not to real scammers.
- The normalizer and the level 1 to 3 generator share the same 49-keyword list, so results on those levels are likely optimistic.
- Punctuation inside words (`gratiiis!!!`) and mixed codes can still slip through.
- Small dataset (1,143 messages; the years mentioned inside the messages range from 2011 to 2017), and the boundary between fraud and promotion is sometimes unclear.
- One seed and 5 folds: the IndoBERT advantage (about 2 macro-F1 points, higher in all 5 folds, paired t-test p of about 0.02) is indicative, not conclusive.
- IndoBERT was run on a Colab GPU; re-runs may differ slightly.
- The demo serves only TF-IDF + LR. IndoBERT needs a GPU, so its results are shown in the tables, not run live.

## Repository layout

| Path | Content |
|---|---|
| `dataset/` | Raw data, processed data, folds (`folds.csv`) and the obfuscated test set |
| `notebooks/` | 01 EDA, 02 preprocessing, 03 folds and obfuscation, 04 modelling on Colab, 05 evaluation |
| `src/` | Preprocessing, normalizer and generator, experiment runner, model scripts, final training, inference |
| `results/` | Summaries, per-fold scores, predictions, error analysis, figures and input hashes |
| `models/` | Final TF-IDF + LR models used by the demo |
| `backend/`, `frontend/` | Web demo |

`src/trainevaluate.py` is an extra experiment (TF-IDF + PCA + LR); its results are in `results/tfidf_pca_lr_*`.

## Run the experiments

```bash
python -m venv .venv
.venv\Scripts\activate          # Windows
python -m pip install -r requirements.txt
```

Run notebooks 01, 02, 03 and 05 in order. Notebook 04 (IndoBERT) needs a GPU: run it on Colab and install `requirements-indobert.txt` there.

Every result file in `results/` has a hash (`*.sha256`) of the folds, the test set and the three source files (`experiment.py`, `obfuscation.py`, `preprocess.py`) that produced it. If you change any of them, saved results are treated as outdated and re-computed. Keep LF line endings (on Windows, run the experiments on Colab or set `git config core.autocrlf false` before cloning), otherwise the hashes will not match.

## Run the demo

```bash
python -m pip install -r backend/requirements.txt
cd backend
python -m uvicorn main:app --port 8000
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.
