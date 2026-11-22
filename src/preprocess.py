import os
import re
import unicodedata
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.model_selection import StratifiedGroupKFold

class CourseDataPreprocessor:
    """
    Preprocessing module implementing data cleaning and transformation 
    guidelines from Data Preparation I & II (COMP6140001).
    """
    def __init__(self, raw_path="dataset/raw/dataset_sms_spam_v2.csv", clean_path="dataset/dataset_clean.csv"):
        self.raw_path = raw_path
        self.clean_path = clean_path

    def clean_text_data(self):
        if not os.path.exists(self.raw_path):
            raise FileNotFoundError(f"Raw dataset not found at {self.raw_path}.")
        
        df = pd.read_csv(self.raw_path, encoding='latin-1')
        print(f"Initial row count: {len(df)}")
        
        text_col = 'text' if 'text' in df.columns else df.columns[0]
        label_col = 'label' if 'label' in df.columns else df.columns[1]
        
        df = df[[text_col, label_col]].dropna()
        df.columns = ['text', 'label']
        
        df = df.drop_duplicates(subset=['text']).reset_index(drop=True)
        print(f"After dropping exact duplicates: {len(df)} rows")
        
        timestamp_pattern = r'^(\d{2}/\d{2}/\d{4}[\d\s\:\-\[\]]+-|\[\d{2}:\d{2}\])\s*'
        
        cleaned_texts = []
        for t in df['text']:
            t_clean = re.sub(timestamp_pattern, '', str(t))
            t_clean = t_clean.lower()
            t_clean = re.sub(r'\s+', ' ', t_clean).strip()
            cleaned_texts.append(t_clean)
            
        df['text_clean'] = cleaned_texts
        df = df[df['text_clean'] != ''].reset_index(drop=True)
        
        os.makedirs("dataset", exist_ok=True)
        df.to_csv(self.clean_path, index=False)
        print(f"Dataset cleaned and saved to {self.clean_path} ({len(df)} rows).")
        return df

    @staticmethod
    def min_max_normalization(series, new_min=0.0, new_max=1.0):
        """v' = [(v - min_A) / (max_A - min_A)] * (new_max_A - new_min_A) + new_min_A[cite: 6]"""
        min_a, max_a = series.min(), series.max()
        if max_a == min_a:
            return series * 0 + new_min
        return ((series - min_a) / (max_a - min_a)) * (new_max - new_min) + new_min

    @staticmethod
    def z_score_normalization(series):
        """v' = (v - mean_A) / std_A[cite: 6]"""
        mu, sigma = series.mean(), series.std()
        return (series - mu) / sigma if sigma != 0 else series * 0

if __name__ == "__main__":
    preprocessor = CourseDataPreprocessor()
    preprocessor.clean_text_data()


@dataclass
class PreprocessConfig:
    """Basic cleaning options; obfuscation decoding belongs to SMSNormalizer.

    Number modes apply only to recognized structured values: ``smart`` uses
    typed tokens, ``blind`` uses __num__, and ``keep`` preserves the values.
    Unclassified digits are always preserved because they may encode letters.
    """
    strip_timestamp: bool = True
    mask_urls: bool = True
    number_mode: str = "smart"
    mask_year: bool = True
    normalize_slang: bool = False


T_URL, T_PHONE, T_USSD, T_PIN = " __url__ ", " __phone__ ", " __ussd__ ", " __pin__ "
T_RP, T_PCT, T_QUOTA, T_YEAR, T_NUM = " __rp__ ", " __pct__ ", " __kuota__ ", " __year__ ", " __num__ "

_TIMESTAMP = re.compile(r"^\s*\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(?:\.\d+)?\.?\s*")
_URL = re.compile(r"(?:https?://|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|co\.id|co|id|me|biz|net|org|ml|ga|tk|cf|gq)\b\S*", re.I)
_USSD = re.compile(r"\*\d+(?:\*\d+)*#")
_PIN = re.compile(r"\b((?:pin|otp)(?:\s+(?:pemenang|undian|anda|hadiah))*)\s*[:;]?\s*(?=[a-z0-9]*\d)(?=[a-z0-9]*[a-z])[a-z0-9]{5,12}\b", re.I)
_RP = re.compile(r"\brp\.?\s?\d+(?:[.,]\d+)*(?:\s?(?:rb|ribu|jt|juta|miliard|miliar|milyar)\b)?|\b\d+(?:[.,]\d+)*\s?(?:rb|ribu|jt|juta|miliard|miliar|milyar)\b", re.I)
_PHONE = re.compile(r"(?<![\w.,])(?:\+?62|0)\d(?:[\s.\-]?\d){7,12}(?!\w)")
_PCT = re.compile(r"(?<!\w)\d+(?:[.,]\d+)?\s?%")
_QUOTA = re.compile(r"(?<!\w)\d+(?:[.,]\d+)?\s?(?:gb|mb|kb|tb)\b", re.I)
_YEAR = re.compile(r"\b20(?:1\d|2\d)\b")

# Protect existing tokens and contact details before masking numeric values.
_PROTECTED_TEXT = re.compile(
    r"(?P<token>__[a-z][a-z0-9_]*__)"
    r"|(?P<email>\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b)"
    rf"|(?P<url>{_URL.pattern})",
    re.IGNORECASE,
)

SLANG = {"yg": "yang", "dgn": "dengan", "utk": "untuk", "tdk": "tidak", "dpt": "dapat", "jgn": "jangan", "sdh": "sudah", "udh": "sudah", "blm": "belum", "krn": "karena", "tp": "tapi", "klo": "kalau", "kalo": "kalau", "gak": "tidak", "ga": "tidak", "nggak": "tidak", "hr": "hari", "sd": "sampai", "plg": "pelanggan", "dr": "dari", "dri": "dari", "hub": "hubungi", "no": "nomor", "nmr": "nomor", "rek": "rekening", "bpk": "bapak", "trims": "terima kasih", "thx": "terima kasih"}

_ZERO_WIDTH = re.compile("[\\u200b-\\u200f\\u202a-\\u202e\\u2060-\\u2064\\ufeff\\u00ad]")
_HOMOGLYPHS = str.maketrans({
    "\u0430": "a", "\u0432": "b", "\u0435": "e", "\u043a": "k", "\u043c": "m",
    "\u043d": "h", "\u043e": "o", "\u0440": "p", "\u0441": "c", "\u0442": "t",
    "\u0443": "y", "\u0445": "x", "\u0456": "i",
    "\u03b1": "a", "\u03b5": "e", "\u03b9": "i", "\u03ba": "k", "\u03bd": "v",
    "\u03bf": "o", "\u03c1": "p", "\u03c4": "t", "\u03c5": "u", "\u0131": "i",
})
_SPACED = re.compile(r"(?<![a-z0-9_])[a-z](?:[\s.\-*]{1,2}[a-z]){3,}(?![a-z0-9_])")
_SYMBOL_IN_WORD = re.compile(r"(?<=[a-z])[*^~|+`](?=[a-z])")
_UNITS = r"(?:hari|hr|jam|bln|bulan|mg|minggu|menit|detik|rb|ribu|jt|juta|gb|mb|sms|g)\b"
_LEET_DIGIT = re.compile(rf"(?<=[a-z])[431057](?!{_UNITS})(?=[a-z])")
_LEET_SYMBOL = re.compile(r"(?<=[a-z])[@$](?=[a-z])")
_ELONGATION = re.compile(r"([a-z])\1{2,}")


def normalize_unicode(text: str) -> str:
    """Normalize a copy for feature detection; clean_text does not call this."""
    text = _ZERO_WIDTH.sub("", text)
    text = unicodedata.normalize("NFKC", text).lower().translate(_HOMOGLYPHS)
    text = unicodedata.normalize("NFKD", text)
    return "".join(c for c in text if not unicodedata.combining(c))


def _mask_structured_values(text: str, cfg: PreprocessConfig) -> str:
    """Mask recognized values without replacing digits inside disguised words."""
    if cfg.number_mode == "keep":
        return text

    def token(smart_token):
        return T_NUM if cfg.number_mode == "blind" else smart_token

    text = _USSD.sub(token(T_USSD), text)
    text = _PIN.sub(lambda match: match.group(1) + token(T_PIN), text)
    for pattern, replacement in (
        (_RP, T_RP), (_PHONE, T_PHONE), (_PCT, T_PCT), (_QUOTA, T_QUOTA),
    ):
        text = pattern.sub(token(replacement), text)
    if cfg.mask_year:
        text = _YEAR.sub(token(T_YEAR), text)
    return text


def clean_text(text: str, cfg: PreprocessConfig | None = None) -> str:
    """Prepare SMS text without decoding or discarding obfuscation characters.

    Lowercase, remove a leading timestamp, mask recognized structured values,
    and standardize whitespace. Preserve Unicode lookalikes, repetitions,
    letter spacing, separators, and unclassified digits for SMSNormalizer.
    """
    cfg = cfg or PreprocessConfig()
    if cfg.number_mode not in ("smart", "blind", "keep"):
        raise ValueError("number_mode must be 'smart', 'blind', or 'keep'.")
    text = str(text).lower()
    if cfg.strip_timestamp:
        text = _TIMESTAMP.sub("", text)
    parts = []
    start = 0
    for match in _PROTECTED_TEXT.finditer(text):
        parts.append(_mask_structured_values(text[start:match.start()], cfg))
        parts.append(T_URL if match.lastgroup == "url" and cfg.mask_urls else match.group())
        start = match.end()
    parts.append(_mask_structured_values(text[start:], cfg))
    text = "".join(parts)
    text = re.sub(r"\s+", " ", text).strip()
    if cfg.normalize_slang:
        text = " ".join(SLANG.get(word, word) for word in text.split())
    return text


_META_URL = re.compile(r"http|www\.|\.com|\.me|\.biz", re.I)
_META_PHONE = re.compile(r"0\d{9,12}")
_META_RP = re.compile(r"\bRp\.?\s?\d|\d\s?(?:rb|ribu|jt|juta)\b", re.I)


def meta_features(raw: pd.Series) -> pd.DataFrame:
    return pd.DataFrame({"length": raw.str.len(), "n_kata": raw.str.split().str.len(), "ada_angka": raw.str.contains(r"\d").astype(int), "ada_url": raw.str.contains(_META_URL).astype(int), "ada_no_hp": raw.str.contains(_META_PHONE).astype(int), "ada_rp": raw.str.contains(_META_RP).astype(int), "ada_ussd": raw.str.contains(_USSD).astype(int), "kapital_ratio": raw.apply(lambda s: sum(c.isupper() for c in s) / max(len(s), 1))})


def _flags(raw: str) -> dict:
    text = _URL.sub(" ", raw)
    low = normalize_unicode(text)
    low_nopin = re.sub(r"pin\s*[:;]?\s*\S+", " ", low)
    non_ascii = any((c.isalpha() and ord(c) > 127) or _ZERO_WIDTH.match(c) for c in text)
    return {"obf_elongasi": bool(_ELONGATION.search(low)), "obf_leet": bool(_LEET_DIGIT.search(low_nopin) or _LEET_SYMBOL.search(low_nopin)), "obf_simbol": bool(_SYMBOL_IN_WORD.search(low)), "obf_huruf_terpisah": bool(_SPACED.search(low)), "obf_unicode": non_ascii}


def obfuscation_flags(raw: pd.Series) -> pd.DataFrame:
    flags = pd.DataFrame([_flags(value) for value in raw], index=raw.index)
    flags["obf_any"] = flags.any(axis=1)
    return flags.astype(int)


def run(cfg: PreprocessConfig | None = None, inp: Path | str = "dataset/raw/dataset_sms_spam_v2.csv", out: Path | str | None = "dataset/processed/dataset_clean.csv") -> pd.DataFrame:
    cfg = cfg or PreprocessConfig()
    df = pd.read_csv(inp)[["Teks", "label"]]
    n0 = len(df)
    df = df.dropna(subset=["Teks", "label"])
    df["Teks"] = df["Teks"].astype(str)
    df["label"] = df["label"].astype(str).str.strip().str.lower()
    conflict = df.groupby("Teks")["label"].transform("nunique") > 1
    df = df[~conflict].drop_duplicates(subset="Teks").reset_index(drop=True)
    print(f"rows: {n0} -> {len(df)} after dropna / conflicts / exact dedup")
    key = df["Teks"].str.lower().str.replace(r"[^a-z\s]", "", regex=True)
    df["template_group"] = key.groupby(key).ngroup()
    df["text_clean"] = df["Teks"].apply(lambda value: clean_text(value, cfg))
    df = df[df["text_clean"].str.len() > 0].reset_index(drop=True)
    df = pd.concat([df, meta_features(df["Teks"]), obfuscation_flags(df["Teks"])], axis=1)
    sgkf = StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=42)
    df["fold"] = -1
    for fold, (_, test) in enumerate(sgkf.split(np.zeros(len(df)), df["label"], df["template_group"])):
        df.loc[test, "fold"] = fold
    if out is not None:
        out = Path(out)
        out.parent.mkdir(parents=True, exist_ok=True)
        df.to_csv(out, index=False)
        print(f"saved {len(df)} rows -> {out}")
    return df
