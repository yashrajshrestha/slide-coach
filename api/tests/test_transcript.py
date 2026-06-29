"""Transcript parsing + metrics — VTT/SRT keep timing; plain TXT degrades."""
from app.ingest.transcript import parse_transcript, count_fillers, DEFAULT_FILLERS

VTT = """WEBVTT

00:00:00.000 --> 00:00:04.000
Hi everyone, I'm Dana.

00:00:04.000 --> 00:00:10.000
We build autonomous dispatch for small trucking fleets.
"""

SRT = """1
00:00:00,000 --> 00:00:04,000
Hi everyone, I'm Dana.

2
00:00:04,000 --> 00:00:10,000
We build autonomous dispatch for small trucking fleets.
"""

TXT = """Hi everyone, I'm Dana.
We build autonomous dispatch for small trucking fleets.
"""


def test_vtt_parses_segments_with_timing():
    t = parse_transcript(VTT, "talk.vtt")
    assert t.timed is True
    assert len(t.segments) == 2
    assert t.segments[0].start == 0.0
    assert t.segments[0].end == 4.0
    assert t.segments[0].text == "Hi everyone, I'm Dana."
    assert t.segments[1].start == 4.0
    assert t.segments[1].end == 10.0


def test_srt_parses_like_vtt():
    t = parse_transcript(SRT, "talk.srt")
    assert t.timed is True
    assert len(t.segments) == 2
    assert t.segments[1].end == 10.0
    assert "autonomous dispatch" in t.segments[1].text


def test_txt_has_no_timing():
    t = parse_transcript(TXT, "talk.txt")
    assert t.timed is False
    assert t.duration_seconds is None
    assert t.wpm is None
    assert len(t.segments) == 2
    assert t.segments[0].start is None


def test_format_detected_from_content_when_no_filename():
    # VTT header should be recognized even without a .vtt name
    t = parse_transcript(VTT, None)
    assert t.timed is True


def test_total_words_counted():
    t = parse_transcript(TXT, "talk.txt")
    # "Hi everyone, I'm Dana." = 4 ; "We build autonomous dispatch for small trucking fleets." = 8  -> 12
    assert t.total_words == 12


def test_wpm_from_timed_transcript():
    t = parse_transcript(VTT, "talk.vtt")
    # 12 words over 10 seconds = 72 wpm
    assert t.duration_seconds == 10.0
    assert round(t.wpm) == 72


def test_count_fillers_is_case_insensitive_and_word_bounded():
    text = "So, um, the problem, you know, is BASICALLY huge. Submarine isn't um-related."
    r = count_fillers(text, ["um", "you know", "basically", "so"])
    assert r.per_word["um"] == 1          # not "Submarine" or "um-related"
    assert r.per_word["you know"] == 1
    assert r.per_word["basically"] == 1   # case-insensitive
    assert r.per_word["so"] == 1
    assert r.total == 4


def test_default_fillers_present():
    assert "um" in DEFAULT_FILLERS and "you know" in DEFAULT_FILLERS
