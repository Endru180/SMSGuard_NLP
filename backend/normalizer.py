import re

# Dictionary from PDF Section 6.2 (Step 7)
SLANG_DICT = {
    "yg": "yang", "dgn": "dengan", "utk": "untuk", "dr": "dari",
    "dri": "dari", "hub": "hubungi", "no": "nomor", "mdpt": "mendapat",
    "dpt": "dapat", "slmt": "selamat", "plg": "pelanggan",
    "yth": "yang terhormat", "sbg": "sebagai", "sd": "sampai",
    "kalo": "kalau", "ga": "tidak", "aja": "saja", "trs": "terus"
}

def normalize_text(text: str):
    original = text
    changes = []
    preserved_numbers = []
    
    # 1. Cleaning basics
    text = text.lower().strip()
    text = re.sub(r'^\d{4}-\d{2}-\d{2}\s\d{2}:\d{2}:\d{2}\s', '', text) # Remove timestamp
    
    tokens = text.split()
    normalized_tokens = []

    for token in tokens:
        # Step 1: Numeric Guard (if >50% digits, leave it alone)
        digit_count = sum(c.isdigit() for c in token)
        if digit_count > 0 and (digit_count / len(token)) >= 0.5:
            normalized_tokens.append(token)
            preserved_numbers.append(token)
            continue

                # Step 2: Protected Tokens & URLs
        protected_tokens = ["4g", "3g", "5g", "3care"]
        clean_token = re.sub(r'[^a-zA-Z0-9]', '', token)
        if (any(url_part in token for url_part in ["http", "www.", ".com", ".id"]) 
            or clean_token in protected_tokens
            or re.match(r'^\d+[a-zA-Z]+$', clean_token)):  # e.g. 5gb, 4g
            normalized_tokens.append(orig_token)
            continue

        orig_token = token

        # Step 3: Symbols to letters (@ -> a, $ -> s)
        if len(re.findall(r'[a-zA-Z]', token)) >= 2:
            token = token.replace("@", "a").replace("$", "s")

        # Step 4: Separators (s.c.a.m -> scam) - simplified for single letters
        if re.match(r'^([a-zA-Z][\.\-\_\*])+[a-zA-Z]$', token):
            token = re.sub(r'[\.\-\_\*]', '', token)

        # Step 5: Elongation (3+ same letters -> 1 letter)
        token = re.sub(r'(.)\1{2,}', r'\1', token)

        # Step 6: Leetspeak (4->a, 3->e, etc. only if it has letters)
        if re.search(r'[a-zA-Z]', token):
            trans = str.maketrans("431058", "aeiosb")
            token = token.translate(trans)

        # Step 7: Slang Expansion
        if token in SLANG_DICT:
            token = SLANG_DICT[token]

        # Step 8: Clean remaining symbols (keep alphanumeric)
        token = re.sub(r'[^a-zA-Z0-9]', '', token)

        if orig_token != token:
            changes.append({"type": "normalization", "from": orig_token, "to": token})
        
        normalized_tokens.append(token)

    return {
        "original": original,
        "normalized": " ".join(normalized_tokens),
        "changes": changes,
        "preserved_numeric_tokens": preserved_numbers
    }