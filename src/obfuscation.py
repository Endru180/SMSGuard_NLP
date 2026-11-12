import re

class SMSNormalizer:
    """
    Intelligent SMS Normalizer for obfuscated Indonesian text.
    Reverses leetspeak, repeated characters, and inserted symbols 
    while protecting critical numeric/domain tokens (phone numbers, PINs, Rp, data packages).
    """
    def __init__(self):
        # Basic leetspeak mapping table
        self.leet_map = {
            '4': 'a', '@': 'a', '3': 'e', '1': 'i', 
            '!': 'i', '0': 'o', '5': 's', '7': 't', '9': 'g'
        }
        
    def normalize(self, text: str) -> str:
        if not isinstance(text, str):
            return ""
        
        protected_tokens = []
        def protect_match(match):
            protected_tokens.append(match.group(0))
            return f"__PROT_{len(protected_tokens)-1}__"

        pattern_protect = r'(Rp[\d\.\,]+|\b08\d{8,11}\b|\b\d+[gG][bB]\b|\b\d+[gG]\b|\b\d+\s*hari\b|\bpin\s*\d+\b)'
        text_protected = re.sub(pattern_protect, protect_match, text, flags=re.IGNORECASE)

        text_lower = text_protected.lower()
        text_clean_symbols = re.sub(r'(?<=[a-z])[\.\-_](?=[a-z])', '', text_lower)

        words = text_clean_symbols.split()
        normalized_words = []
        for word in words:
            if word.startswith("__PROT_"):
                normalized_words.append(word)
                continue
            new_word = "".join([self.leet_map.get(c, c) for c in word])
            new_word = re.sub(r'(.)\1{2,}', r'\1\1', new_word)
            normalized_words.append(new_word)
            
        text_joined = " ".join(normalized_words)

        for idx, token in enumerate(protected_tokens):
            text_joined = text_joined.replace(f"__PROT_{idx}__", token)

        return re.sub(r'\s+', ' ', text_joined).strip()


class SMSObfuscator:
    """
    Generator for obfuscated test sets (Levels 1 to 3).
    """
    def obfuscate_level(self, text: str, level: int) -> str:
        trigger_words = ['hadiah', 'menang', 'selamat', 'pulsa', 'rp', 'bank', 'pin', 'link', 'klik', 'info']
        words = text.split()
        obfuscated_words = []
        
        for word in words:
            w_lower = word.lower()
            is_trigger = any(tw in w_lower for tw in trigger_words)
            
            if is_trigger and len(word) > 2:
                if level == 1:
                    word = word.replace('a', '4').replace('e', '3').replace('i', '1').replace('o', '0')
                elif level == 2:
                    word = word.replace('a', '4@').replace('e', '3').replace('i', '1!')
                    word = ".".join(list(word))
                elif level == 3:
                    word = " ".join(list(word.replace('a', '4').replace('e', '3')))
            
            obfuscated_words.append(word)
            
        return " ".join(obfuscated_words)