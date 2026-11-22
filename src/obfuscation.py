"""Rule-based SMS normalization and obfuscation.

Levels 1–3 obfuscate configured keywords. Level 4 obfuscates every word
(except protected URLs, email addresses, numbers/codes, and tokens).
"""

import random
import re
import unicodedata


OBFUSCATION_LEVELS = (1, 2, 3, 4)


class SMSBase:
    """Shared configuration and helpers for both SMS modules."""

    KEYWORDS = (
        "hadiah", "menang", "selamat", "pulsa", "rp", "bank", "pin",
        "link", "klik", "info", "pemenang", "undian", "terpilih",
        "kejutan", "tukar", "transfer", "rekening", "nasabah", "uang",
        "tunai", "kirim", "segera", "gratis", "hubungi", "kredit",
        "pinjaman", "bunga", "dana", "akun", "saldo", "cek", "kode",
        "cair", "resmi", "diskon", "paket", "spesial", "klaim",
        "giveaway", "tagihan", "investasi", "komisi", "bonus", "pencairan",
        "voucher", "hadiahnya", "informasikan", "memenangkan",
        "mendapatkan", "mendapat",
    )

    CHAR_TO_LEET = {
        "a": ("4", "@"), "e": ("3",), "i": ("1", "!"),
        "o": ("0",), "s": ("5", "$"), "t": ("7",),
        "g": ("9",), "z": ("2",), "b": ("8",),
    }
    LEET_TO_CHAR = {
        symbol: letter
        for letter, symbols in CHAR_TO_LEET.items()
        for symbol in symbols
    }
    LEET_TO_CHAR["|"] = "i"

    INVISIBLE_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff\u00ad]")
    UNICODE_TRANSLATION = str.maketrans({
        "а": "a", "е": "e", "о": "o", "р": "p", "с": "c", "х": "x",
        "і": "i", "у": "y", "А": "A", "Е": "E", "О": "O", "Р": "P",
        "С": "C", "Х": "X", "І": "I", "У": "Y",
    })

    # Matched values are left unchanged by both modules.
    PROTECTED_RE = re.compile(
        r"__[a-z][a-z0-9_]*__"
        r"|(?:https?://|www\.)[^\s<>]+"
        r"|\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b"
        r"|\b(?:[a-z0-9-]+\.)+(?:com|co\.id|id|net|org|me|biz|io|app)\b(?:/[^\s<>]*)?"
        r"|\b(?:otp|pin)\s*[:;]?\s*[a-z0-9]*\d[a-z0-9]*\b"
        r"|\brp\.?\s*\d+(?:[.,]\d+)*(?:\s*(?:rb|ribu|jt|juta|miliar))?\b"
        r"|(?<!\w)(?:\+?62|08)(?:[ .-]?\d){8,12}(?!\w)"
        r"|\b\d+(?:[.,]\d+)?\s*(?:gb|mb|kb|tb|g|hari|jam|bulan|menit)\b"
        r"|\*\d+(?:\*\d+)*#",
        re.IGNORECASE,
    )

    @classmethod
    def clean_unicode(cls, text: str) -> str:
        text = unicodedata.normalize("NFKC", text)
        return cls.INVISIBLE_RE.sub("", text).translate(cls.UNICODE_TRANSLATION)

    @classmethod
    def transform_unprotected(cls, text: str, transform) -> str:
        """Run a transformation only outside protected spans."""
        parts = []
        start = 0
        for match in cls.PROTECTED_RE.finditer(text):
            parts.append(transform(text[start:match.start()]))
            parts.append(match.group())
            start = match.end()
        parts.append(transform(text[start:]))
        return "".join(parts)


class SMSNormalizer(SMSBase):
    """Decode common leetspeak, punctuation-separated and spaced keywords."""

    TOKEN_RE = re.compile(r"[a-z0-9@$!|]+")
    SEPARATED_RE = re.compile(
        r"[a-z0-9@$!|]+(?:[._*~`-]+[a-z0-9@$!|]+)+"
    )

    def __init__(self, vocabulary=None):
        self.vocabulary = set(self.KEYWORDS)
        if vocabulary is not None:
            self.vocabulary.update(word.lower() for word in vocabulary)
        self.spaced_patterns = self._build_spaced_patterns()

    def _build_spaced_patterns(self):
        patterns = []
        for word in sorted(self.vocabulary, key=len, reverse=True):
            if len(word) < 3 or not word.isalpha():
                continue
            letters = []
            for char in word:
                variants = re.escape(char + "".join(self.CHAR_TO_LEET.get(char, ())))
                letters.append(f"[{variants}]")
            patterns.append((re.compile(r"(?<!\w)" + r"\s+".join(letters) + r"(?!\w)"), word))
        return patterns

    @classmethod
    def _decode(cls, token: str) -> str:
        token = token.replace("4@", "a").replace("1!", "i")
        # Decode symbol substitutions inside words, preserving edge punctuation.
        token = re.sub(
            r"(?<=[a-z0-9])[!@$|](?=[a-z0-9])",
            lambda match: cls.LEET_TO_CHAR[match.group()],
            token,
        )
        return "".join(
            cls.LEET_TO_CHAR.get(char, char) if char not in "!@$|" else char
            for char in token
        )

    def _normalize_word(self, match):
        word = match.group()
        # Keep numeric-only values and standalone leading symbols intact.
        if not re.search(r"[a-z]", word) or word.startswith(("@", "$")):
            return word

        decoded = self._decode(word)
        if decoded in self.vocabulary:
            return decoded

        # Only shorten repetitions when the result is a known word.
        collapsed = re.sub(r"([a-z])\1+", r"\1", decoded)
        if collapsed in self.vocabulary:
            return collapsed
        return decoded

    def _normalize_chunk(self, text: str) -> str:
        text = text.lower()
        for pattern, word in self.spaced_patterns:
            text = pattern.sub(word, text)

        def join_separators(match):
            original = match.group()
            candidate = re.sub(r"[._*~`-]", "", original)
            return candidate if re.search(r"[a-z]", candidate) else original

        text = self.SEPARATED_RE.sub(join_separators, text)
        text = self.TOKEN_RE.sub(self._normalize_word, text)

        # Merge split words only when the result is in the vocabulary.
        for word in sorted(self.vocabulary, key=len, reverse=True):
            if len(word) >= 3 and word.isalpha():
                for split in range(1, len(word)):
                    left, right = word[:split], word[split:]
                    text = re.sub(
                        rf"(?<!\w){re.escape(left)}\s+{re.escape(right)}(?!\w)",
                        word, text,
                    )
        return text

    def normalize(self, text: str) -> str:
        if not isinstance(text, str):
            return ""
        text = self.clean_unicode(text)
        result = self.transform_unprotected(text, self._normalize_chunk)
        return re.sub(r"\s+", " ", result).strip()


class SMSObfuscator(SMSBase):
    """Levels 1–3 target keywords; Level 4 targets all alphabetic words."""

    WORD_RE = re.compile(r"[a-zA-Z]+")
    SEPARATORS = (".", "_", "-", "*", "~")

    def __init__(self, seed=None, keywords=None):
        self.rng = random.Random(seed)
        self.keywords = set(self.KEYWORDS if keywords is None else keywords)

    def _substitute(self, word: str, probability: float) -> str:
        result = []
        for char in word:
            variants = self.CHAR_TO_LEET.get(char.lower())
            if variants and self.rng.random() < probability:
                result.append(self.rng.choice(variants))
            else:
                result.append(char)
        return "".join(result)

    def _repeat(self, word: str, probability: float) -> str:
        return "".join(
            char + (char if char.isalpha() and self.rng.random() < probability else "")
            for char in word
        )

    def _mixed_case(self, word: str, probability: float) -> str:
        return "".join(
            char.upper() if char.isalpha() and self.rng.random() < probability else char
            for char in word
        )

    def _moderate(self, word: str) -> str:
        # Insert separators between logical units (4@ and 1! stay together).
        units = ["4@" if c.lower() == "a" else "1!" if c.lower() == "i" else c.lower()
                 for c in word]
        return self.rng.choice(self.SEPARATORS).join(
            self._repeat(unit, 0.10) for unit in units
        )

    def _strong(self, word: str) -> str:
        word = self._substitute(word, 0.75)
        word = self._repeat(word, 0.15)
        return " ".join(self._mixed_case(word, 0.40))

    def _obfuscate_word(self, word: str, level: int) -> str:
        if level != 4 and (len(word) <= 2 or not any(
            keyword in word.lower() for keyword in self.keywords
        )):
            return word

        if level == 1:
            return self._substitute(word, 0.45)
        if level == 2:
            return self._moderate(word)
        if level == 3:
            return self._strong(word)

        # All-word stress test: choose among existing obfuscation families.
        strategy = self.rng.choice(("leet", "separator", "spacing", "repeat"))
        if strategy == "leet":
            result = self._substitute(word, 0.85)
        elif strategy == "separator":
            result = self._moderate(word)
        elif strategy == "spacing":
            result = self._strong(word)
        else:
            result = self._repeat(word, 0.65)

        # Ensure each eligible word is actually altered, including short words.
        return result if result != word else word + word[-1]

    def _obfuscate_chunk(self, text: str, level: int) -> str:
        return self.WORD_RE.sub(lambda m: self._obfuscate_word(m.group(), level), text)

    def obfuscate_level(self, text: str, level: int) -> str:
        if level not in OBFUSCATION_LEVELS:
            raise ValueError("Level must be 1, 2, 3, or 4.")
        if not isinstance(text, str):
            return ""
        text = self.clean_unicode(text)
        return self.transform_unprotected(text, lambda chunk: self._obfuscate_chunk(chunk, level))
