"""Script -> list of spoken chunks.

- Paragraphs are separated by blank lines.
- A line like  [pause 2]  or  [pause 1.5s]  inserts that many seconds of silence.
- Lines starting with  //  are comments and are skipped.
- Each paragraph is split into sentences, and sentences are grouped into chunks of up to MAX_CHARS.
- Spoken text is normalized (numbers, money, years, abbreviations...) so the TTS reads it naturally;
  the original wording is kept for subtitles.
"""
import re
from dataclasses import dataclass, field
from pathlib import Path

from num2words import num2words

MAX_CHARS = 280

# ---------------------------------------------------------------- lexicon (user pronunciations)

def load_lexicon(path):
    """lexicon.txt lines:  Word = how to say it   (case-insensitive, whole words). # comments allowed."""
    rules = []
    p = Path(path)
    if not p.exists():
        return rules
    for line in p.read_text(encoding="utf-8").splitlines():
        line = line.split("#", 1)[0].strip()
        if "=" in line:
            src, dst = (s.strip() for s in line.split("=", 1))
            if src:
                rules.append((re.compile(rf"(?<![\w]){re.escape(src)}(?![\w])", re.I), dst))
    rules.sort(key=lambda r: -len(r[0].pattern))  # longest first so phrases win over single words
    return rules


# ---------------------------------------------------------------- normalization

ABBREV = {
    "Mr.": "Mister", "Mrs.": "Missus", "Ms.": "Miz", "Dr.": "Doctor", "Prof.": "Professor",
    "St.": "Saint", "Jr.": "Junior", "Sr.": "Senior", "vs.": "versus", "etc.": "etcetera",
    "e.g.": "for example", "i.e.": "that is", "approx.": "approximately", "Mt.": "Mount",
    "a.m.": "A M", "p.m.": "P M", "U.S.": "U S", "U.K.": "U K", "Inc.": "Incorporated",
    "Ltd.": "Limited", "Co.": "Company", "Corp.": "Corporation", "Ave.": "Avenue", "Gen.": "General",
}
UNITS = {
    "km": "kilometers", "m": "meters", "cm": "centimeters", "mm": "millimeters", "kg": "kilograms",
    "g": "grams", "lb": "pounds", "lbs": "pounds", "mph": "miles per hour", "kph": "kilometers per hour",
    "km/h": "kilometers per hour", "ft": "feet", "mi": "miles", "GB": "gigabytes", "MB": "megabytes",
    "TB": "terabytes", "GHz": "gigahertz", "MHz": "megahertz", "ms": "milliseconds", "fps": "frames per second",
    "°C": "degrees Celsius", "°F": "degrees Fahrenheit", "K": "thousand",
}
CURRENCY = {"$": ("dollar", "dollars", "cent", "cents"), "€": ("euro", "euros", "cent", "cents"),
            "£": ("pound", "pounds", "penny", "pence")}
SCALES = r"(thousand|million|billion|trillion)"
NUM = r"\d+(?:,\d{3})*(?:\.\d+)?"   # 1947, 1,234, 3.5 (never swallows a trailing comma)


def _n(x):
    return num2words(int(x))


def _num(s):
    """'1,234.5' -> words."""
    s = s.replace(",", "")
    if "." in s:
        whole, frac = s.split(".", 1)
        return f"{_n(whole or 0)} point {' '.join(_n(d) for d in frac)}"
    return _n(s)


def _year(y):
    y = int(y)
    return num2words(y, to="year")


def _plural_decade(words):
    return re.sub(r"y$", "ies", words) if words.endswith("y") else words + "s"


def _currency(m):
    sym, amount, scale = m.group(1), m.group(2), m.group(3)
    one, many, sub1, subn = CURRENCY[sym]
    if scale:
        return f"{_num(amount)} {scale} {many}"
    amount = amount.replace(",", "")
    whole, _, cents = amount.partition(".")
    whole_i = int(whole or 0)
    c = int(cents.ljust(2, "0")[:2]) if cents else 0
    cents_txt = f"{_n(c)} {sub1 if c == 1 else subn}" if c else ""
    if whole_i == 0 and cents_txt:
        return cents_txt
    out = f"{_n(whole_i)} {one if whole_i == 1 else many}"
    return f"{out} and {cents_txt}" if cents_txt else out


def normalize(text, lexicon=()):
    t = text
    for rx, dst in lexicon:
        t = rx.sub(dst, t)
    # typography
    t = (t.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
          .replace("…", "...").replace(" ", " ").replace("–", "-"))
    t = re.sub(r"\s*—\s*", ", ", t)                      # em dash -> comma pause
    for k, v in ABBREV.items():
        t = re.sub(rf"(?<![\w.]){re.escape(k)}", v, t)
    t = t.replace(" & ", " and ")
    t = re.sub(r"#(\d+)", r"number \1", t)
    # money ($5m, $2.5bn, $10k shorthand first)
    short = {"k": "thousand", "m": "million", "bn": "billion", "b": "billion"}
    t = re.sub(rf"([$€£])({NUM})(k|m|bn|b)\b",
               lambda m: f"{_num(m.group(2))} {short[m.group(3).lower()]} {CURRENCY[m.group(1)][1]}", t, flags=re.I)
    t = re.sub(rf"([$€£])({NUM})(?:\s*{SCALES})?", _currency, t)
    # percent
    t = re.sub(rf"({NUM})\s?%", lambda m: f"{_num(m.group(1))} percent", t)
    # decades: 1990s, '90s
    t = re.sub(r"\b(1[1-9]|20)(\d0)s\b", lambda m: _plural_decade(_year(m.group(1) + m.group(2))), t)
    t = re.sub(r"'(\d0)s\b", lambda m: _plural_decade(_n(m.group(1))), t)
    # ordinals
    t = re.sub(r"\b(\d+)(st|nd|rd|th)\b", lambda m: num2words(int(m.group(1)), to="ordinal"), t)
    # times 3:30, 10:00
    t = re.sub(r"\b(\d{1,2}):(\d{2})\b",
               lambda m: f"{_n(m.group(1))} o'clock" if m.group(2) == "00"
               else f"{_n(m.group(1))} {'oh ' + _n(m.group(2)) if m.group(2)[0] == '0' else _n(m.group(2))}", t)
    # numeric ranges 10-20
    t = re.sub(r"\b(\d+)\s?-\s?(\d+)\b", lambda m: f"{m.group(1)} to {m.group(2)}", t)
    # number + unit
    unit_rx = "|".join(re.escape(u) for u in sorted(UNITS, key=len, reverse=True))
    t = re.sub(rf"({NUM})\s?({unit_rx})(?![\w/])", lambda m: f"{_num(m.group(1))} {UNITS[m.group(2)]}", t)
    # years (standalone 1100-2099, not part of a bigger number like 1,500,000 or 2024.5)
    t = re.sub(r"(?<![\d,.])\b(1[1-9]\d\d|20\d\d)\b(?!\d|,\d|\.\d)", lambda m: _year(m.group(1)), t)
    # any remaining numbers (scale words like "5 million" just follow naturally)
    t = re.sub(NUM, lambda m: _num(m.group(0)), t)
    t = re.sub(r"\s+", " ", t).strip()
    return t


def words_for_scoring(text, lexicon=()):
    """Normalize then reduce to bare lowercase words, for comparing script vs. Whisper transcript."""
    t = normalize(text, lexicon).lower().replace("-", " ")
    t = re.sub(r"[^a-z0-9' ]", " ", t).replace("'", "")
    return t.split()


# ---------------------------------------------------------------- chunking

_PROTECT = [k for k in ABBREV] + ["No.", "Vol.", "Fig."]
_SENT_END = re.compile(r"([.!?][\"')\]]*)\s+(?=[\"'(\[]?[A-Z0-9])")
_PAUSE = re.compile(r"^\[\s*pause\s+(\d+(?:\.\d+)?)\s*s?\s*\]$", re.I)


@dataclass
class Chunk:
    idx: int
    para: int
    text: str            # original wording (subtitles)
    spoken: str          # normalized (sent to TTS)
    pause_after: float = 0.0
    extra: dict = field(default_factory=dict)


def split_sentences(par):
    protected = par
    for i, k in enumerate(_PROTECT):
        protected = protected.replace(k, k.replace(".", f"\u0000{i}\u0000"))
    parts = _SENT_END.sub("\\1\n", protected).split("\n")  # keep closing quotes with their sentence
    out = []
    for s in parts:
        s = re.sub(r"\u0000\d+\u0000", ".", s).strip()
        if s:
            out.append(s)
    return out


def _split_long(sentence, limit):
    """Split an over-long sentence at , ; : boundaries."""
    if len(sentence) <= limit:
        return [sentence]
    pieces, cur = [], ""
    for part in re.split(r"(?<=[,;:])\s+", sentence):
        if cur and len(cur) + len(part) + 1 > limit:
            pieces.append(cur)
            cur = part
        else:
            cur = f"{cur} {part}".strip()
    if cur:
        pieces.append(cur)
    return pieces


def build_chunks(script_text, lexicon=(), max_chars=MAX_CHARS, sentence_gap=0.35, paragraph_gap=0.8):
    blocks, cur = [], []
    for line in script_text.splitlines():
        s = line.strip()
        if s.startswith("//"):
            continue
        m = _PAUSE.match(s)
        if m:
            if cur:
                blocks.append(("text", " ".join(cur))); cur = []
            blocks.append(("pause", float(m.group(1))))  # replaces the normal gap at that spot
        elif not s:
            if cur:
                blocks.append(("text", " ".join(cur))); cur = []
        else:
            cur.append(s)
    if cur:
        blocks.append(("text", " ".join(cur)))

    chunks, para = [], 0
    for kind, val in blocks:
        if kind == "pause":
            if chunks:
                chunks[-1].pause_after = val
                chunks[-1].extra["explicit_pause"] = True
            continue
        para += 1
        sentences = [p for s in split_sentences(val) for p in _split_long(s, max_chars)]
        group = []
        for s in sentences:
            if group and len(" ".join(group)) + len(s) + 1 > max_chars:
                chunks.append(Chunk(len(chunks) + 1, para, " ".join(group), "", sentence_gap))
                group = []
            group.append(s)
        if group:
            chunks.append(Chunk(len(chunks) + 1, para, " ".join(group), "", sentence_gap))
        if chunks:
            chunks[-1].pause_after = paragraph_gap
    for c in chunks:
        c.spoken = normalize(c.text, lexicon)
    if chunks:
        chunks[-1].pause_after = 0.0
    return chunks


if __name__ == "__main__":  # quick preview:  python textprep.py script.txt [lexicon.txt]
    import sys
    lex = load_lexicon(sys.argv[2]) if len(sys.argv) > 2 else []
    for c in build_chunks(Path(sys.argv[1]).read_text(encoding="utf-8"), lex):
        print(f"[{c.idx:03d}] p{c.para} +{c.pause_after}s\n   {c.text}\n-> {c.spoken}\n")
