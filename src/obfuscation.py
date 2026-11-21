import re
import random
import unicodedata


# SMS Normalizer
class SMSNormalizer:
    """
    Rule-based normalizer for obfuscated text.
    Preserves recognized URLs, emails, numeric values, and preprocessing tokens.
    """

    # Set up leetspeak mappings, protected-value patterns, and spaced-keyword patterns.
    def __init__(self):
        # Basic leetspeak mapping table
        self.leet_map = {
            '4': 'a', '@': 'a', '3': 'e', '1': 'i', 
            '!': 'i', '0': 'o', '5': 's', '7': 't', '9': 'g', '$': 's'
        }

        # Identify protected values and existing preprocessing tokens before cleaning words.
        self.protected_pattern = re.compile(
            r'__[a-z][a-z0-9_]*__'
            r'|(?:https?://|www\.)\S+'
            r'|\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b'
            r'|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|co\.id|id|net|org|me|biz|tk|ml|ga|cf|gq)\b(?:/\S*)?'
            r'|\b(?:pin|otp)\s*[:;]?\s*[a-z0-9]*\d[a-z0-9]*\b'
            r'|\brp\.?\s*\d+(?:[.,]\d+)*(?:\s*(?:rb|ribu|jt|juta|miliar)\b)?'
            r'|(?<!\w)(?:\+?62|08)(?:[ .-]?\d){8,12}(?!\w)'
            r'|\b\d+(?:[.,]\d+)?\s*(?:gb|mb|kb|tb|g|hari|jam|bulan|menit)\b'
            r'|\*\d+(?:\*\d+)*#',
            re.IGNORECASE,
        )

        # Joins spaced letters in common words stated in scams/promotions
        self.spaced_patterns = []
        keywords = ('hadiah', 'menang', 'selamat', 'pulsa', 'rp', 'bank', 'pin', 'link', 'klik', 'info', 'pemenang', 'undian', 'terpilih', 'kejutan', 'tukar', 'transfer', 'rekening', 'nasabah', 'uang', 'tunai', 'kirim', 'segera', 'gratis', 'hubungi', 'kredit', 'pinjaman', 'bunga', 'dana', 'akun', 'saldo', 'cek', 'kode', 'cair', 'resmi', 'diskon', 'paket', 'spesial', 'klaim', 'giveaway', 'tagihan', 'investasi', 'komisi', 'bonus', 'pencairan', 'voucher', 'hadiahnya', 'informasikan')
        
        # Match pemenang before menang, and pinjaman before pin.
        for word in sorted(keywords, key=len, reverse=True):
            
            letters = []
            for letter in word:
                variants = letter + ''.join(c for c, value in self.leet_map.items() if value == letter)
                letters.append('[' + re.escape(variants) + ']')
                
            pattern = r'(?<!\w)' + r'\s+'.join(letters) + r'(?!\w)'
            self.spaced_patterns.append((re.compile(pattern), word))



    # Decode leetspeak and shorten repeated letters in a token while preserving standalone numbers and trailing exclamation marks.
    def _normalize_word(self, match):
        word = match.group(0)
        # Leave mentions and currency-like tokens alone instead of treating their prefix as a letter.
        if word.startswith(('@', '$')):
            return word
        # Numeric-only tokens (including amounts and codes) are not leetspeak.
        if not re.search(r'[a-z]', word):
            return word
        
        # The generator uses two characters to represent one letter at level 2.
        word = word.replace('4@', 'a').replace('1!', 'i')
        word = re.sub(r'(?<=[a-z0-9])!(?=[a-z0-9])', 'i', word)
        
        # Convert @ and $ only inside a word, preserving leading/trailing symbols.
        word = re.sub(r'(?<=[a-z0-9])[@$](?=[a-z0-9])',
                      lambda m: self.leet_map[m.group(0)], word)
        word = ''.join(self.leet_map.get(c, c) if c not in '!@$' else c for c in word)
        return re.sub(r'([a-z])\1{2,}', r'\1\1', word)



    # Lowercase unprotected text, join disguised words, and normalize each resulting token.
    def _normalize_unprotected(self, text):
        text = text.lower()
        for pattern, word in self.spaced_patterns:
            text = pattern.sub(word, text)

        # Remove separators inside words even when they touch leetspeak digits.
        # Remove inserted separators from sequences containing letters while preserving numeric-only sequences.
        def join_letters(match):
            value = match.group(0)
            return re.sub(r'[.\-_*^~|+`]', '', value) if re.search(r'[a-z]', value) else value

        text = re.sub(r'[a-z0-9@$!]+(?:[.\-_*^~|+`]+[a-z0-9@$!]+)+', join_letters, text)

        return re.sub(r'[a-z0-9@$!]+', self._normalize_word, text)


    
    # Clean Unicode, normalize text around protected values, and return the message with consistent spacing.
    def normalize(self, text: str) -> str:
        if not isinstance(text, str):
            return ""
        
        text = unicodedata.normalize('NFKC', text)
        text = re.sub(r'[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff\u00ad]', '', text)
        text = text.translate(str.maketrans({
            'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'х': 'x',
            'А': 'A', 'Е': 'E', 'О': 'O', 'Р': 'P', 'С': 'C', 'Х': 'X',
        }))

        # Process only the gaps between protected values; no placeholders to corrupt.
        parts = []
        start = 0
        for match in self.protected_pattern.finditer(text):
            parts.append(self._normalize_unprotected(text[start:match.start()]))
            parts.append(match.group(0))
            start = match.end()
        parts.append(self._normalize_unprotected(text[start:]))
        return re.sub(r'\s+', ' ', ''.join(parts)).strip()


class SMSBase:
    """Shared configuration for SMS generation and normalization."""

    LEET_MAP = {
        "4": "a", "@": "a",
        "3": "e",
        "1": "i", "!": "i", "|": "i",
        "0": "o",
        "5": "s", "$": "s",
        "7": "t",
        "9": "g",
        "2": "z",
        "8": "b"
    }

    # Multi-character representations must be decoded first.
    MULTI_MAP = {
        "4@": "a",
        "1!": "i",
    }

    KEYWORDS = (
        "hadiah", "menang", "selamat", "pulsa", "rp",
        "bank", "pin", "link", "klik", "info", "pemenang",
        "undian", "terpilih", "kejutan", "tukar", "transfer",
        "rekening", "nasabah", "uang", "tunai", "kirim",
        "segera", "gratis", "hubungi", "kredit", "pinjaman",
        "bunga", "dana", "akun", "saldo", "cek", "kode",
        "cair", "resmi", "diskon", "paket", "spesial",
        "klaim", "giveaway", "tagihan", "investasi",
        "komisi", "bonus", "pencairan", "voucher",
        "hadiahnya", "informasikan", "memenangkan",
        "mendapatkan", "mendapat"
    )

    PROTECTED_PATTERN = re.compile(
        r'__[a-z][a-z0-9_]*__'
        r'|(?:https?://|www\.)[^\s]+'
        r'|\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b'
        r'|\b[a-z0-9-]+(?:\.[a-z0-9-]+)+\b'
        r'|\b(?:pin|otp)\s*[:;]?\s*[a-z0-9]*\d[a-z0-9]*\b'
        r'|\brp\.?\s*\d+(?:[.,]\d+)?'
        r'(?:\s*(?:rb|ribu|jt|juta|miliar)\b)?'
        r'|(?<!\w)(?:\+?62|08)(?:[ .-]?\d){8,12}(?!\w)'
        r'|\b\d+(?:[.,]\d+)?\s*'
        r'(?:gb|mb|kb|tb|g|hari|jam|bulan|menit)\b'
        r'|\*\d+(?:\*\d+)*#',
        re.IGNORECASE
    )

    UNICODE_MAP = str.maketrans({
        "а": "a", "е": "e", "о": "o",
        "р": "p", "с": "c", "х": "x",
        "і": "i", "у": "y",
        "А": "A", "Е": "E", "О": "O",
        "Р": "P", "С": "C", "Х": "X",
        "І": "I", "У": "Y"
    })

    @staticmethod
    def clean_unicode(text):
        text = unicodedata.normalize("NFKC", text)

        # Remove invisible and directional formatting characters.
        text = re.sub(
            r'[\u200b-\u200f\u202a-\u202e'
            r'\u2060-\u2064\ufeff\u00ad]',
            '',
            text
        )

        return text.translate(SMSBase.UNICODE_MAP)


# SMS OBFUSCATION GENERATOR

class SMSObfuscator(SMSBase):

    def __init__(self, seed=None):
        self.rng = random.Random(seed)

        # Multiple possible representations per character.
        self.obfuscation_map = {
            "a": ["4", "@"],
            "e": ["3"],
            "i": ["1", "!"],
            "o": ["0"],
            "s": ["5", "$"],
            "t": ["7"],
            "g": ["9"],
            "z": ["2"],
            "b": ["8"]
        }

        self.separators = [".", "_", "-", "*", "~"]

    def _replace_characters(self, word, probability):
        result = []

        for char in word:
            if char.lower() in self.obfuscation_map:
                if self.rng.random() < probability:
                    replacement = self.rng.choice(
                        self.obfuscation_map[char.lower()]
                    )
                    result.append(replacement)
                    continue

            result.append(char)

        return ''.join(result)

    def _apply_separator(self, word, separator=None):
        if len(word) < 2:
            return word

        if separator is None:
            separator = self.rng.choice(self.separators)

        return separator.join(list(word))

    def _apply_spacing(self, word):
        return " ".join(list(word))

    def _apply_repetition(self, word, probability=0.15):
        result = []

        for char in word:
            result.append(char)

            if char.isalpha() and self.rng.random() < probability:
                result.append(char)

        return ''.join(result)

    def _apply_mixed_case(self, word, probability=0.3):
        result = []

        for char in word:
            if char.isalpha() and self.rng.random() < probability:
                result.append(char.upper())
            else:
                result.append(char)

        return ''.join(result)

    def obfuscate_level(self, text: str, level: int) -> str:
        if not isinstance(text, str):
            return ""

        if level not in (1, 2, 3):
            raise ValueError("Level must be 1, 2, or 3.")

        text = self.clean_unicode(text)

        # Preserve protected values.
        parts = []
        start = 0

        for match in self.PROTECTED_PATTERN.finditer(text):
            parts.append(
                self._obfuscate_unprotected(
                    text[start:match.start()],
                    level
                )
            )

            parts.append(match.group(0))
            start = match.end()

        parts.append(
            self._obfuscate_unprotected(text[start:], level)
        )

        return ''.join(parts)

    def _obfuscate_unprotected(self, text, level):

        # Only modify words, preserving punctuation and whitespace.
        def transform(match):
            word = match.group(0)

            lower = word.lower()

            is_trigger = any(
                keyword in lower
                for keyword in self.KEYWORDS
            )

            if not is_trigger or len(word) <= 2:
                return word

            if level == 1:
                # Mild: basic leetspeak.
                word = self._replace_characters(
                    word,
                    probability=0.45
                )

            elif level == 2:
                # Moderate: multi-character replacements,
                # punctuation insertion, and repetition.
                word = word.lower()

                word = word.replace("a", "4@")
                word = word.replace("i", "1!")

                word = self._apply_repetition(
                    word,
                    probability=0.10
                )

                if len(word) > 1:
                    word = self._apply_separator(word)

            elif level == 3:
                # Strong: character spacing, substitutions,
                # repetition, and mixed capitalization.
                word = self._replace_characters(
                    word,
                    probability=0.75
                )

                word = self._apply_repetition(
                    word,
                    probability=0.15
                )

                word = self._apply_mixed_case(
                    word,
                    probability=0.4
                )

                word = self._apply_spacing(word)

            return word

        return re.sub(
            r'[a-zA-Z]+',
            transform,
            text
        )
if __name__ == "__main__":
    normalizer = SMSNormalizer()
    obfuscator = SMSObfuscator(seed=42)

    message = "Selamat! Anda memenangkan hadiah sebesar Rp500.000."

    print("Original:", message)

    for level in range(1, 4):
        result = obfuscator.obfuscate_level(message, level)
        normalized = normalizer.normalize(result)

        print(f"\nLevel {level}")
        print("Obfuscated:", result)
        print("Normalized:", normalized)
