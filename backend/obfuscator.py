import random

def obfuscate_text(text: str, level: int, seed: int = 42):
    random.seed(seed)
    
    # Parameters based on PDF Section 7
    params = {
        1: {"p": 0.15, "q": 0.0,  "r": 0.0},
        2: {"p": 0.30, "q": 0.20, "r": 0.0},
        3: {"p": 0.40, "q": 0.30, "r": 0.15}
    }
    p, q, r = params.get(level, params[1]).values()
    
    leet_map = {'a': '4', 'e': '3', 'i': '1', 'o': '0', 's': '5', 'b': '8'}
    vowels = ['a', 'i', 'u', 'e', 'o']
    
    tokens = text.split()
    obfuscated_tokens = []
    operations = set()

    for token in tokens:
        # Rule: Never change numeric tokens
        if sum(c.isdigit() for c in token) > 0 and sum(c.isdigit() for c in token) / len(token) >= 0.5:
            obfuscated_tokens.append(token)
            continue
            
        chars = list(token)
        new_chars = []
        
        for char in chars:
            lower_c = char.lower()
            
            # 1. Leetspeak
            if lower_c in leet_map and random.random() < p:
                new_chars.append(leet_map[lower_c])
                operations.add("leetspeak")
            else:
                new_chars.append(char)

        # 2. Elongation
        if q > 0 and len(token) > 2:
            temp_chars = []
            for char in new_chars:
                temp_chars.append(char)
                if char.lower() in vowels and random.random() < q:
                    repeat_count = random.randint(1, 3)
                    temp_chars.extend([char] * repeat_count)
                    operations.add("elongation")
            new_chars = temp_chars

        obfuscated_token = "".join(new_chars)

        # 3. Separator (Symbols)
        if r > 0 and len(obfuscated_token) >= 4 and obfuscated_token.isalpha():
            if random.random() < r:
                obfuscated_token = ".".join(list(obfuscated_token))
                operations.add("separator")

        obfuscated_tokens.append(obfuscated_token)

    return {
        "obfuscated": " ".join(obfuscated_tokens),
        "level": level,
        "seed": seed,
        "operations_applied": list(operations)
    }