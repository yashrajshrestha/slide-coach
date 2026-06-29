from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, File, Form, HTTPException, Response, UploadFile
from sqlalchemy.orm import Session

from .db import get_db, init_db
from .ingest.slides import ConversionError, UnsupportedFormatError
from .models import CoachingSession, Slide
from .service import UploadFilePayload, create_session


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="SlideCoach API", lifespan=lifespan)


@app.get("/api/health")
def health():
    return {"status": "ok"}


def _metrics(s: CoachingSession) -> dict:
    return {
        "words": s.words,
        "wpm": s.wpm,
        "fillers": s.fillers,
        "talkSeconds": s.talk_seconds,
        "timed": s.timed,
    }


def _session_summary(s: CoachingSession) -> dict:
    return {
        "id": s.id,
        "title": s.title,
        "deviceId": s.device_id,
        "createdAt": s.created_at.isoformat(),
        "slideCount": len(s.slides),
        "metrics": _metrics(s),
    }


def _session_detail(s: CoachingSession) -> dict:
    return {
        **_session_summary(s),
        "slides": [
            {
                "id": sl.id, "index": sl.index, "text": sl.text,
                "width": sl.width, "height": sl.height,
                "imageUrl": f"/api/slides/{sl.id}/image",
            }
            for sl in s.slides
        ],
        "lines": [
            {"id": ln.id, "index": ln.index, "start": ln.start, "end": ln.end, "text": ln.text}
            for ln in s.lines
        ],
    }


@app.post("/api/sessions", status_code=201)
async def create_coaching_session(
    deviceId: str = Form(...),
    title: str = Form("Untitled"),
    transcript_text: str | None = Form(None),
    slides: list[UploadFile] = File(...),
    transcript: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    slide_payloads = [UploadFilePayload(filename=f.filename, content=await f.read()) for f in slides]
    t_bytes = await transcript.read() if transcript is not None else None
    t_name = transcript.filename if transcript is not None else None
    try:
        session = create_session(
            db, device_id=deviceId, title=title,
            slide_files=slide_payloads,
            transcript_bytes=t_bytes, transcript_filename=t_name,
            transcript_text=transcript_text,
        )
    except (UnsupportedFormatError, ConversionError) as e:
        raise HTTPException(status_code=400, detail=str(e))
    return _session_detail(session)


@app.get("/api/sessions")
def list_sessions(deviceId: str, db: Session = Depends(get_db)):
    rows = (
        db.query(CoachingSession)
        .filter(CoachingSession.device_id == deviceId)
        .order_by(CoachingSession.created_at.desc())
        .all()
    )
    return [_session_summary(s) for s in rows]


@app.get("/api/sessions/{session_id}")
def get_session(session_id: str, db: Session = Depends(get_db)):
    s = db.get(CoachingSession, session_id)
    if not s:
        raise HTTPException(status_code=404, detail="Session not found")
    return _session_detail(s)


@app.get("/api/slides/{slide_id}/image")
def slide_image(slide_id: str, db: Session = Depends(get_db)):
    sl = db.get(Slide, slide_id)
    if not sl:
        raise HTTPException(status_code=404, detail="Slide not found")
    return Response(content=sl.image_png, media_type="image/png")
