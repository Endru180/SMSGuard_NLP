from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.model_selection import StratifiedGroupKFold


DEFAULT_INPUT = Path("dataset/processed/dataset_clean.csv")
DEFAULT_OUTPUT = Path("dataset/folds.csv")


def create_folds(input_path=DEFAULT_INPUT, output_path=DEFAULT_OUTPUT, n_splits=5, seed=42):
    """
    Creates grouped, stratified cross-validation splits.
    Existing template groups from preprocessing are reused to avoid leakage.
    """
    input_path = Path(input_path)
    output_path = Path(output_path)
    if not input_path.exists():
        raise FileNotFoundError(f"{input_path} missing. Run preprocessing first.")

    df = pd.read_csv(input_path)
    required = {"text_clean", "label"}
    missing = required - set(df.columns)
    if missing:
        raise ValueError(f"Input is missing required columns: {sorted(missing)}")

    # Reuse the groups made by preprocessing; otherwise each cleaned text is a group.
    if "template_group" not in df.columns:
        key = df["text_clean"].astype(str).str.lower().str.replace(r"[^a-z\s]", "", regex=True)
        df["template_group"] = key.groupby(key).ngroup()

    skf = StratifiedGroupKFold(n_splits=n_splits, shuffle=True, random_state=seed)
    df['fold'] = -1

    for fold_idx, (_, val_idx) in enumerate(
        skf.split(np.zeros(len(df)), df['label'], df['template_group'])
    ):
        df.loc[val_idx, 'fold'] = fold_idx

    output_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(output_path, index=False)
    print(f"Stratified {n_splits}-folds created and saved to {output_path}!")
    return df

if __name__ == "__main__":
    create_folds()
