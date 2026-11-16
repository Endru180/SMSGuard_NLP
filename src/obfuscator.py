import random
import re

# Comprehensive Indonesian SMS Scam, Phishing, and Promo Trigger Vocabulary
INDONESIAN_TRIGGER_WORDS = {
    "banking": [
        "rekening", "saldo", "transfer", "atm", "bri", "bca", "mandiri", 
        "bni", "cimb", "permata", "danamon", "brimo", "mbanking", "livin", 
        "klikbca", "mobilenanking", "debit", "kredit", "pin", "otp", "token"
    ],
    
    "prizes": [
        "hadiah", "menang", "pemenang", "selamat", "undian", "poin", 
        "voucher", "telepon", "smartphone", "mobil", "motor", "cek", 
        "claim", "klaim", "kupon", "bonus", "cashback"
    ],
    
    "alerts": [
        "blokir", "terblokir", "pajak", "polisi", "polda", "kpk", 
        "ojk", "biaya", "administrasi", "admin", "pusat", "resmi", 
        "verifikasi", "aktivasi", "update", "pemutakhiran", "darurat"
    ],
    
    "fintech": [
        "dana", "gopay", "ovo", "shopeepay", "linkaja", "pinjaman", 
        "kredit", "kilat", "tanpa", "agunan", "cair", "tunai", "rupiah", 
        "cepat", "mudah", "resmi", "bunga", "cicilan"
    ],
    
    "promotions": [
        "diskon", "promo", "sale", "murah", "gratis", "bayar", "nanti", 
        "spesial", "khusus", "yuk", "klik", "link", "tautan", "web", 
        "situs", "info", "hubungi", "cs", "whatsapp", "wa"
    ]
}

# Flat list of all triggers combined
ALL_TRIGGERS = [word for category in INDONESIAN_TRIGGER_WORDS.values() for word in category]


class AdvancedWordObfuscator:
    def __init__(self, seed: int = 42):
        self.rng = random.Random(seed)
        
        # Expanded multi-variant leetspeak mappings
        self.leet_map = {
            'a': ['4', '@', 'A', '4', 'ɑ'],
            'b': ['8', 'ß', '6', '13', 'I3', 'þ'],
            'c': ['(', '¢', '<', '©'],
            'd': ['|)', 'cl', '0', 'ð', 'D'],
            'e': ['3', '£', '€', '&', '3', 'ë'],
            'f': ['ph', '|=', 'ƒ', 'F'],
            'g': ['9', '&', '6', 'g', '9', 'q'],
            'h': ['|-|', '#', 'h', '4', '1-1'],
            'i': ['1', '!', '|', 'l', 'ì', 'í', 'î', 'ï'],
            'j': ['_|', '¿', 'J'],
            'k': ['|<', '1<', 'x', 'K', 'X'],
            'l': ['1', '|_', '£', 'I', 'L'],
            'm': ['|V|', 'nn', 'M', '11'],
            'n': ['1V', 'Ñ', 'N'],
            'o': ['0', 'Q', 'ø', '()', '¤', '°'],
            'p': ['q', 'P', '9'],
            'q': ['0,', '9', '2', 'Q'],
            'r': ['|2', '12', '®', 'R', 'r'],
            's': ['$', '5', '§', 'z', 'S', '2'],
            't': ['7', '+', '†', 'T', '-|-'],
            'u': ['µ', 'v', 'U'],
            'v': ['v', 'V', 'u'],
            'w': ['vv', 'VV', 'w', 'W'],
            'x': ['><', '}{', '%', 'x', 'X', '*'],
            'y': ['j', '¥', 'Y', 'ÿ'],
            'z': ['2', '%', 'Z', '7_']
        }
        
        self.symbols = ['.', '-', '_', '*', '~', '#']

    def _apply_leetspeak(self, word: str, intensity: float = 0.5) -> str:
        chars = list(word)
        for i, char in enumerate(chars):
            lower_c = char.lower()
            if lower_c in self.leet_map and self.rng.random() < intensity:
                chars[i] = self.rng.choice(self.leet_map[lower_c])
        return "".join(chars)

    def _apply_repetition(self, word: str, max_repeats: int = 2) -> str:
        if len(word) <= 2:
            return word
        chars = list(word)
        idx = self.rng.randint(0, len(chars) - 1)
        # Don't repeat if it's already a symbol or number
        if chars[idx].isalnum():
            chars[idx] = chars[idx] * self.rng.randint(2, max_repeats + 1)
        return "".join(chars)

    def _apply_symbol_injection(self, word: str) -> str:
        if len(word) <= 2:
            return word
        chars = list(word)
        # 1-2 Random cut
        num_inserts = self.rng.choice([1, 1, 2]) if len(word) > 4 else 1
        indices = self.rng.sample(range(1, len(chars)), min(num_inserts, len(chars) - 1))
        
        for idx in sorted(indices, reverse=True):
            chars.insert(idx, self.rng.choice(self.symbols))
        return "".join(chars)

    def _apply_adversarial_spacing(self, word: str) -> str:
        # h a d i a h / h.a.d.i.a.h
        separator = self.rng.choice([' ', '  ', '.', '-'])
        return separator.join(list(word))

    def _apply_mixed_casing(self, word: str) -> str:
        return "".join(c.upper() if self.rng.random() > 0.5 else c.lower() for c in word)

    def obfuscate(self, word: str, level: int = 1) -> str:
        """
        Obfuscates a single word based on complexity levels (1, 2, or 3).
        Preserves pure numbers, currencies, or very short words.
        """
        if not word or not isinstance(word, str):
            return word
            
        # check for non-obfus digits or special tokens
        if word.isdigit() or len(word) <= 2 or word.startswith("Rp"):
            return word

        # level 1:Typo
        if level == 1:
            strategy = self.rng.choice(['leet_light', 'repeat', 'case'])
            if strategy == 'leet_light':
                return self._apply_leetspeak(word, intensity=0.3)
            elif strategy == 'repeat':
                return self._apply_repetition(word, max_repeats=1)
            else:
                return self._apply_mixed_casing(word)

        # level 2:  + symbol
        elif level == 2:
            word = self._apply_leetspeak(word, intensity=0.6)
            if self.rng.random() > 0.4:
                word = self._apply_symbol_injection(word)
            if self.rng.random() > 0.7:
                word = self._apply_mixed_casing(word)
            return word

        # level 3: all
        elif level == 3: 
            # 35% chance ada spacing
            if self.rng.random() < 0.35:
                return self._apply_adversarial_spacing(word)
            
            # kalo gak ya, semuanya udh
            word = self._apply_leetspeak(word, intensity=0.9)
            word = self._apply_symbol_injection(word)
            word = self._apply_repetition(word, max_repeats=2)
            return word

        return word


# --- Test Bench ---
if __name__ == "__main__":
    obfuscator = AdvancedWordObfuscator(seed=42)
    
    sample_words = ["hadiah", "rekening", "verifikasi", "pinjaman", "diskon"]
    
    print("=== Testing Obfuscator on Trigger Vocabulary ===")
    for w in sample_words:
        print(f"Original: {w:<12} | L1: {obfuscator.obfuscate(w, 1):<18} | L2: {obfuscator.obfuscate(w, 2):<20} | L3: {obfuscator.obfuscate(w, 3)}")
        
    print(f"\nTotal loaded trigger words across categories: {len(ALL_TRIGGERS)}")