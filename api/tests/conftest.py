import os
import tempfile

# Point the app at a throwaway SQLite DB BEFORE importing it (prod uses Postgres).
_TMP_DB = os.path.join(tempfile.mkdtemp(), "test.db")
os.environ["DATABASE_URL"] = f"sqlite:///{_TMP_DB}"
os.environ.setdefault("ANTHROPIC_API_KEY", "test-key")

import fitz  # noqa: E402
import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.db import Base, engine  # noqa: E402
from app.main import app  # noqa: E402


@pytest.fixture(autouse=True)
def _fresh_db():
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    yield
    Base.metadata.drop_all(engine)


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def pdf_bytes():
    def _make(texts):
        doc = fitz.open()
        for t in texts:
            page = doc.new_page(width=960, height=540)
            page.insert_text((72, 72), t, fontsize=24)
        data = doc.tobytes()
        doc.close()
        return data
    return _make


VTT = """WEBVTT

00:00:00.000 --> 00:00:04.000
So, um, we lose empty miles.

00:00:04.000 --> 00:00:10.000
Northwind is an AI dispatcher that fills the truck.
"""
