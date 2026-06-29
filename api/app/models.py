import uuid
from datetime import datetime

from sqlalchemy import (
    Boolean, Column, DateTime, Float, ForeignKey, Integer, LargeBinary, String, Text,
)
from sqlalchemy.orm import relationship

from .db import Base


def _uuid() -> str:
    return uuid.uuid4().hex


class CoachingSession(Base):
    __tablename__ = "sessions"

    id = Column(String(32), primary_key=True, default=_uuid)
    device_id = Column(String(128), index=True, nullable=False)
    title = Column(String(300), nullable=False, default="Untitled")
    words = Column(Integer, nullable=False, default=0)
    wpm = Column(Float, nullable=True)
    fillers = Column(Integer, nullable=False, default=0)
    talk_seconds = Column(Float, nullable=True)
    timed = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    slides = relationship(
        "Slide", back_populates="session", cascade="all, delete-orphan", order_by="Slide.index",
    )
    lines = relationship(
        "Line", back_populates="session", cascade="all, delete-orphan", order_by="Line.index",
    )


class Slide(Base):
    __tablename__ = "slides"

    id = Column(String(32), primary_key=True, default=_uuid)
    session_id = Column(String(32), ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    index = Column(Integer, nullable=False)
    text = Column(Text, default="")
    image_png = Column(LargeBinary, nullable=False)
    width = Column(Integer, nullable=False)
    height = Column(Integer, nullable=False)

    session = relationship("CoachingSession", back_populates="slides")


class Line(Base):
    __tablename__ = "lines"

    id = Column(String(32), primary_key=True, default=_uuid)
    session_id = Column(String(32), ForeignKey("sessions.id", ondelete="CASCADE"), index=True)
    index = Column(Integer, nullable=False)
    start = Column(Float, nullable=True)
    end = Column(Float, nullable=True)
    text = Column(Text, default="")

    session = relationship("CoachingSession", back_populates="lines")
