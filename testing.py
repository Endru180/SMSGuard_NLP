## File only meant for testing purposed, removed later on

from src.obfuscation import SMSNormalizer

normalizer = SMSNormalizer()

messages = [
    "p 3 m 3 n a n g",
    "H4D14H",
    "h.4.d.1.4.h",
    "h 4 d i 4 h",
    "halo!!!",
    "Rp 100.000 OTP: AB1234",
    "https://bank123.com",
    "__url__ __phone__",
]

for message in messages:
    print(f"{message!r} -> {normalizer.normalize(message)!r}")