"""TF-IDF + Logistic Regression baseline for SMS-Guard.

Run from the repo root:
    python src/run_tfidf.py

This file only defines the model. The folds, clean and level 1–4 test sets, and the
metrics are handled by run_experiment (see experiment.py).
"""
from sklearn.feature_extraction.text import TfidfVectorizer # turns each SMS into TF-IDF weights (decimal numbers, not learned embeddings)
from sklearn.linear_model import LogisticRegression # The main classifier
from sklearn.pipeline import make_pipeline # assembling the vectorizer and the classifier into a single "production pipeline"

try:
    from .experiment import run_experiment
except ImportError:
    from experiment import run_experiment

def tfidf_lr_fit_predict(train_texts, train_labels, test_sets):
    # Vocabulary, IDF weights and classifier are all learned from the training folds only.
    model = make_pipeline(
        TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True), # single words + word pairs; a word repeated n times counts as 1 + log(n), not n
        LogisticRegression(max_iter=1000, random_state=42), # max_iter: enough steps to converge; random_state: reproducible results
    )
    model.fit(train_texts, train_labels) # Train the model
    return {name: model.predict(texts) for name, texts in test_sets.items()}

if __name__ == "__main__":
    run_experiment(tfidf_lr_fit_predict, "tfidf_lr") # See experiment.py for full details of run_experiment function
