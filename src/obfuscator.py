import re

class SMSNormalizer:
    def __init__(self):
        self.reverse_leet = {
            '4': 'a', '@': 'a', 'ɑ': 'a',
            '8': 'b', 'ß': 'b', '6': 'b',
            '(': 'c', '¢': 'c', '<': 'c',
            '3': 'e', '£': 'e', '€': 'e',
            '9': 'g', '&': 'g',
            '1': 'i', '!': 'i', '|': 'i', 'l': 'i', 'ì': 'i', 'í': 'i', 'î': 'i', 'ï': 'i',
            '0': 'o', 'ø': 'o', '¤': 'o',
            '$': 's', '5': 's', '§': 's', '2': 's',
            '7': 't', '+': 't', '†': 't',
            'µ': 'u',
            'v': 'v',
            'x': 'x',
            '¥': 'y',
            'z': 'z'
        }
        
        self.adversarial_symbols_pattern = re.compile(r'[\.\-_*~#]')

    def normalize_word(self, word: str) -> str:
        """
        Normalizes a single word by stripping adversarial noise, 
        reversing leetspeak, while preserving numbers and currency markers.
        """
        if not word or not isinstance(word, str):
            return word

        if word.isdigit() or len(word) <= 2 or word.lower().startswith("rp"):
            return word

        cleaned = self.adversarial_symbols_pattern.sub('', word)

    
        normalized_chars = []
        for char in cleaned.lower():
            if char in self.reverse_leet:
                normalized_chars.append(self.reverse_leet[char])
            else:
                normalized_chars.append(char)
                
        return "".join(normalized_chars)

    def normalize_text(self, text: str) -> str:
        """
        Token-level normalization pipeline for an entire SMS message.
        """
        if not isinstance(text, str):
            return ""
            
        #handle spaces
        tokens = text.split()
        normalized_tokens = []
        
        for token in tokens:
            # Preserve boundary punctuation while cleaning core word
            prefix_match = re.match(r'^[^\w]+', token)
            suffix_match = re.search(r'[^\w]+$', token)
            
            prefix = prefix_match.group(0) if prefix_match else ""
            suffix = suffix_match.group(0) if suffix_match else ""
            
            core = token[len(prefix):len(token)-len(suffix)] if (len(prefix) + len(suffix)) < len(token) else token
            
            normalized_core = self.normalize_word(core)
            normalized_tokens.append(prefix + normalized_core + suffix)
            
        return " ".join(normalized_tokens)

# --- Test Bench ---
if __name__ == "__main__":
    normalizer = SMSNormalizer()
    
    test_cases = [
        "h4diah 50jt r.e.k.e.n.i.n.g bca",
        "Rp 50.000.000 transfer ke atm",
        "h   a   d   i   a   h gratis kuota 10GB",
        "v3r.1f1k@s1 akun bri anda"
    ]
    
    print("=== Testing SMS Normalizer ===")
    for test in test_cases:
        print(f"Original:   {test}")
        print(f"Normalized: {normalizer.normalize_text(test)}\n")