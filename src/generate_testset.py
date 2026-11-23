import pandas as pd
from pathlib import Path

try:
    from .obfuscation import OBFUSCATION_LEVELS, SMSObfuscator
except ImportError:
    from obfuscation import OBFUSCATION_LEVELS, SMSObfuscator


def generate_testset(input_path="dataset/processed/dataset_clean.csv", output_path="dataset/obfuscated_testset.csv"):
    """
    Generate one synthetic variant per SMS for each obfuscation level (1–4).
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
    obfuscator = SMSObfuscator(seed=42)  # fixed seed -> same test set every run
    
    records = []
    for idx, row in df.iterrows():
        orig_text = row['text_clean']
        label = row['label']
        
        for level in OBFUSCATION_LEVELS:
            obf_text = obfuscator.obfuscate_level(orig_text, level=level)
            records.append({
                'original_idx': idx,
                'level': level,
                'text_original': orig_text,
                'text_obfuscated': obf_text,
                'label': label
            })
            
    df_obf = pd.DataFrame(records)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    df_obf.to_csv(output_path, index=False)
    print(f"Obfuscated testset (Levels 1-4) saved to {output_path}!")
    return df_obf

if __name__ == "__main__":
    generate_testset()
