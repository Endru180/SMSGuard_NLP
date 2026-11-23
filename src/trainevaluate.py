"""Evaluate TF-IDF + PCA + Logistic Regression on clean SMS and levels 1–4.

Each fold trains separate raw-text and normalized-text models. The shared
experiment runner scores only variants of the held-out messages.
"""

from sklearn.decomposition import PCA
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

try:
    from .experiment import run_experiment
except ImportError:
    from experiment import run_experiment


def pca_lr_fit_predict(train_texts, train_labels, test_sets):
    """Fit vocabulary, PCA, and classifier using training messages only."""
    vectorizer = TfidfVectorizer(max_features=1000)
    train_vectors = vectorizer.fit_transform(train_texts).toarray()
    pca = PCA(n_components=0.90, random_state=42)
    train_features = pca.fit_transform(train_vectors)
    model = LogisticRegression(random_state=42)
    model.fit(train_features, train_labels)

    return {
        name: model.predict(pca.transform(vectorizer.transform(texts).toarray()))
        for name, texts in test_sets.items()
    }


def evaluate_models(
    folds_path="dataset/folds.csv",
    test_path="dataset/obfuscated_testset.csv",
    out_dir="results",
    only_folds=None,
    resume=True,
):
    """Report clean and level 1–4 metrics with and without normalization."""
    return run_experiment(
        pca_lr_fit_predict,
        "tfidf_pca_lr",
        folds_path=folds_path,
        test_path=test_path,
        out_dir=out_dir,
        only_folds=only_folds,
        resume=resume,
    )


if __name__ == "__main__":
    evaluate_models()
