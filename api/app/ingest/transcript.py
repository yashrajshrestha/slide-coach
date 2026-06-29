"""Parse a delivery transcript into timed segments and derive speaking metrics.

VTT and SRT carry timestamps, so we can compute real talk time / WPM. Plain TXT
has no timing, so pacing metrics degrade to None — the rest of the report still works.
"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

DEFAULT_FILLERS = ["um", "uh", "like", "you know", "basically", "actually", "so", "just"]

# matches 00:00:04.000 / 00:04,000 / 1:02:03.5 etc. (h optional)
_TS = re.compile(r"(?:(\d+):)?(\d{1,2}):(\d{1,2})[.,](\d{1,3})")
_ARROW = "-->"


@dataclass
class Segment:
    text: str
    start: float | None = None
    end: float | None = None
    words: int = 0


@dataclass
class Transcript:
    segments: list[Segment] = field(default_factory=list)
    timed: bool = False
    total_words: int = 0
    duration_seconds: float | None = None
    wpm: float | None = None


@dataclass
class FillerResult:
    total: int = 0
    per_word: dict[str, int] = field(default_factory=dict)


def _word_count(text: str) -> int:
    return len(text.split())


def _parse_ts(token: str) -> float | None:
    m = _TS.search(token)
    if not m:
        return None
    h, mm, ss, frac = m.groups()
    hours = int(h) if h else 0
    millis = int(frac.ljust(3, "0")[:3])
    return hours * 3600 + int(mm) * 60 + int(ss) + millis / 1000.0


def _looks_timed(content: str, filename: str | None) -> bool:
    if filename:
        low = filename.lower()
        if low.endswith((".vtt", ".srt")):
            return True
        if low.endswith(".txt"):
            return False
    head = content.lstrip()[:32].upper()
    return head.startswith("WEBVTT") or _ARROW in content


def _parse_timed(content: str) -> list[Segment]:
    segments: list[Segment] = []
    blocks = re.split(r"\n\s*\n", content.strip())
    for block in blocks:
        lines = [ln for ln in block.splitlines() if ln.strip()]
        if not lines or lines[0].strip().upper().startswith("WEBVTT"):
            continue
        arrow_idx = next((i for i, ln in enumerate(lines) if _ARROW in ln), None)
        if arrow_idx is None:
            continue
        left, right = lines[arrow_idx].split(_ARROW, 1)
        start, end = _parse_ts(left), _parse_ts(right)
        text = " ".join(ln.strip() for ln in lines[arrow_idx + 1:]).strip()
        if not text:
            continue
        segments.append(Segment(text=text, start=start, end=end, words=_word_count(text)))
    return segments


def _parse_plain(content: str) -> list[Segment]:
    return [
        Segment(text=ln.strip(), words=_word_count(ln))
        for ln in content.splitlines()
        if ln.strip()
    ]


def parse_transcript(content: str, filename: str | None = None) -> Transcript:
    timed = _looks_timed(content, filename)
    segments = _parse_timed(content) if timed else _parse_plain(content)
    # a "timed" file with no parseable cues falls back to plain
    if timed and not segments:
        timed = False
        segments = _parse_plain(content)

    total_words = sum(s.words for s in segments)
    duration = None
    wpm = None
    if timed:
        ends = [s.end for s in segments if s.end is not None]
        starts = [s.start for s in segments if s.start is not None]
        if ends and starts:
            duration = max(ends) - min(starts)
            if duration > 0:
                wpm = total_words / (duration / 60.0)
    return Transcript(
        segments=segments, timed=timed, total_words=total_words,
        duration_seconds=duration, wpm=wpm,
    )


def count_fillers(text: str, fillers: list[str] | None = None) -> FillerResult:
    fillers = fillers or DEFAULT_FILLERS
    per_word: dict[str, int] = {}
    total = 0
    for phrase in fillers:
        parts = [re.escape(p) for p in phrase.split()]
        # hyphen treated as a word char so "um-related" doesn't match "um"
        pattern = r"(?<![\w-])" + r"\s+".join(parts) + r"(?![\w-])"
        n = len(re.findall(pattern, text, flags=re.IGNORECASE))
        per_word[phrase] = n
        total += n
    return FillerResult(total=total, per_word=per_word)
