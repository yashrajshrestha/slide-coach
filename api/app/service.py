"""Turn uploaded slide files + a transcript into a persisted coaching session."""
from __future__ import annotations

from dataclasses import dataclass

from sqlalchemy.orm import Session

from .ingest.slides import ingest_slides
from .ingest.transcript import count_fillers, parse_transcript
from .models import CoachingSession, Line, Slide


@dataclass
class UploadFilePayload:
    filename: str | None
    content: bytes


def create_session(
    db: Session,
    *,
    device_id: str,
    title: str,
    slide_files: list[UploadFilePayload],
    transcript_bytes: bytes | None = None,
    transcript_filename: str | None = None,
    transcript_text: str | None = None,
) -> CoachingSession:
    # 1) slides — flatten all uploaded files into a single ordered page list
    pages: list[Slide] = []
    idx = 0
    for f in slide_files:
        for page in ingest_slides(f.content, f.filename):
            pages.append(Slide(
                index=idx, text=page.text, image_png=page.image_png,
                width=page.width, height=page.height,
            ))
            idx += 1

    # 2) transcript — file (VTT/SRT/TXT) takes precedence over pasted text
    if transcript_bytes is not None:
        content = transcript_bytes.decode("utf-8", errors="replace")
        transcript = parse_transcript(content, transcript_filename)
    elif transcript_text:
        content = transcript_text
        transcript = parse_transcript(content, None)
    else:
        content = ""
        transcript = parse_transcript("", None)

    fillers = count_fillers(content).total

    session = CoachingSession(
        device_id=device_id,
        title=title or "Untitled",
        words=transcript.total_words,
        wpm=transcript.wpm,
        fillers=fillers,
        talk_seconds=transcript.duration_seconds,
        timed=transcript.timed,
        slides=pages,
        lines=[
            Line(index=i, start=s.start, end=s.end, text=s.text)
            for i, s in enumerate(transcript.segments)
        ],
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return session
