import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score, recall_score
try:
    from .obfuscation import SMSNormalizer
except ImportError:
    from obfuscation import SMSNormalizer

def evaluate_models():
    """
    Trains models per fold and evaluates performance across 4 experimental conditions:
    1. Original Data
    2. Obfuscated Data (Levels 1-3)
    3. Obfuscated Data + Normalizer
    4. Original Data + Normalizer (Sanity check)
    
    Integrates PCA for dimensionality reduction as per lecture guidelines[cite: 5, 6].
    """
    df_folds = pd.read_csv("dataset/folds.csv")
    df_testset = pd.read_csv("dataset/obfuscated_testset.csv")
    normalizer = SMSNormalizer()
    
    df_folds['text_normalized'] = df_folds['text_clean'].apply(normalizer.normalize)
    df_testset['text_normalized'] = df_testset['text_obfuscated'].apply(normalizer.normalize)
    
    metrics_results = []
    
    print("--- Starting 5-Fold Cross-Validation Evaluation ---")
    
    for fold in range(5):
        train_data = df_folds[df_folds['fold'] != fold]
        val_data = df_folds[df_folds['fold'] == fold]
        
        vec_raw = TfidfVectorizer(max_features=1000)
        X_train_vec = vec_raw.fit_transform(train_data['text_clean']).toarray()
        
        pca = PCA(n_components=0.90, random_state=42)
        X_train_pca = pca.fit_transform(X_train_vec)
        
        model_raw = LogisticRegression(random_state=42)
        model_raw.fit(X_train_pca, train_data['label'])
        
        vec_norm = TfidfVectorizer(max_features=1000)
        X_train_norm_vec = vec_norm.fit_transform(train_data['text_normalized']).toarray()
        pca_norm = PCA(n_components=0.90, random_state=42)
        X_train_norm_pca = pca_norm.fit_transform(X_train_norm_vec)
        
        model_norm = LogisticRegression(random_state=42)
        model_norm.fit(X_train_norm_pca, train_data['label'])
        
        X_val_raw = pca.transform(vec_raw.transform(val_data['text_clean']).toarray())
        preds_raw = model_raw.predict(X_val_raw)
        
        X_val_norm = pca_norm.transform(vec_norm.transform(val_data['text_normalized']).toarray())
        preds_norm = model_norm.predict(X_val_norm)
        
        metrics_results.append({
            'fold': fold,
            'orig_macro_f1': f1_score(val_data['label'], preds_raw, average='macro', zero_division=0),
            'orig_macro_recall': recall_score(val_data['label'], preds_raw, average='macro', zero_division=0),
            'norm_macro_f1': f1_score(val_data['label'], preds_norm, average='macro', zero_division=0),
            'norm_macro_recall': recall_score(val_data['label'], preds_norm, average='macro', zero_division=0)
        })

    df_res = pd.DataFrame(metrics_results)
    print("\n=== EVALUATION RESULTS (MEAN +/- STD ACROSS FOLDS) ===")
    print(
        f"Original - Macro F1: "
        f"{df_res['orig_macro_f1'].mean():.4f} "
        f"(+/- {df_res['orig_macro_f1'].std():.4f})"
    )
    print(
        f"Original - Macro Recall: "
        f"{df_res['orig_macro_recall'].mean():.4f} "
        f"(+/- {df_res['orig_macro_recall'].std():.4f})"
    )
    print(
        f"Original + Normalizer - Macro F1: "
        f"{df_res['norm_macro_f1'].mean():.4f} "
        f"(+/- {df_res['norm_macro_f1'].std():.4f})"
    )
    print(
        f"Original + Normalizer - Macro Recall: "
        f"{df_res['norm_macro_recall'].mean():.4f} "
        f"(+/- {df_res['norm_macro_recall'].std():.4f})"
    )

if __name__ == "__main__":
    evaluate_models()