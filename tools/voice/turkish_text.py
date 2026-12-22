"""Writes a Turkish line the way it is said: numbers become words, and short forms become letters."""

import re

ONES = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"]
TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"]

# How to say words that the model gets wrong.
SAY = {
    "CI/CD": "si-ay, si-di",
    "CI": "si-ay",
    "CD": "si-di",
    "A/B": "ey bi",
    "API": "ey-pi-ay",
    "DNS": "dii-en-es",
    "CDN": "si-dii-en",
    "TTL": "ti-ti-el",
    "LLM": "el-el-em",
    "MCP": "em-si-pi",
    "HTTP": "eyç-ti-ti-pi",
    "IP": "ay-pi",
    "cache": "keş",
    "Cache": "Keş",
    "hash map": "heş mep",
    "Hash map": "Heş mep",
    "version control": "vörjın kontrol",
    "pizza.shop": "pizza nokta şop",
}


def number(n: int) -> str:
    if n == 0:
        return "sıfır"
    words = []
    for size, name in ((1_000_000, "milyon"), (1000, "bin")):
        if n >= size:
            count, n = divmod(n, size)
            words += [name] if size == 1000 and count == 1 else [number(count), name]
    if n >= 100:
        words += [ONES[n // 100] if n >= 200 else "", "yüz"]
        n %= 100
    words += [TENS[n // 10], ONES[n % 10]]
    return " ".join(word for word in words if word)


def ordinal(n: int) -> str:
    words = number(n)
    if words.endswith("dört"):
        words = words[:-1] + "d"
    if words[-1] in "aeıioöuü":
        return words + {"a": "ncı", "ı": "ncı", "e": "nci", "i": "nci", "o": "ncu", "u": "ncu", "ö": "ncü", "ü": "ncü"}[words[-1]]
    last = [letter for letter in words if letter in "aeıioöuü"][-1]
    return words + {"a": "ıncı", "ı": "ıncı", "e": "inci", "i": "inci", "o": "uncu", "u": "uncu", "ö": "üncü", "ü": "üncü"}[last]


def with_ending(match: re.Match) -> str:
    words, ending = number(int(match[1])), match[2]
    if words.endswith("dört") and ending[0] in "aeıioöuü":
        words = words[:-1] + "d"
    return words + ending


def spoken(text: str) -> str:
    for word, said in SAY.items():
        text = re.sub(rf"(?<!\w){re.escape(word)}[’']?(?![A-Z])", said, text)
    text = re.sub(r"(?<=\d)\.(?=\d{3}(?!\d))", "", text)  # 1.000
    text = re.sub(r"%(?=\d)", "yüzde ", text)
    text = re.sub(r"(\d+)[’'](\w+)", with_ending, text)
    text = re.sub(r"(\d+)\. (?=[a-zçğıöşü])", lambda m: ordinal(int(m[1])) + " ", text)
    text = re.sub(r"\d+", lambda m: number(int(m[0])), text)
    return text[0].replace("i", "İ").upper() + text[1:]
