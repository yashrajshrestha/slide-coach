"""Ingest uploaded slides into per-slide rendered images + extracted text.

PDF and images are handled directly by PyMuPDF. PPTX is converted to PDF first via
headless LibreOffice (present in the api Docker image). Keynote (.key) is proprietary,
so we ask the user to export to PDF rather than failing cryptically.
"""
from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
from dataclasses import dataclass

import fitz  # PyMuPDF

RENDER_ZOOM = 2.0  # 2x for crisp slide thumbnails
_IMAGE_EXTS = {"png", "jpg", "jpeg", "gif", "webp", "bmp", "tif", "tiff"}


class UnsupportedFormatError(Exception):
    """The uploaded file type can't be ingested (e.g. Keynote)."""


class ConversionError(Exception):
    """A format that needs conversion (PPTX) could not be converted."""


@dataclass
class SlidePage:
    index: int
    text: str
    image_png: bytes
    width: int
    height: int


def _ext(filename: str | None) -> str:
    return (filename or "").rsplit(".", 1)[-1].lower() if filename and "." in filename else ""


def _render(page) -> tuple[bytes, int, int]:
    pix = page.get_pixmap(matrix=fitz.Matrix(RENDER_ZOOM, RENDER_ZOOM))
    return pix.tobytes("png"), pix.width, pix.height


def ingest_pdf(data: bytes) -> list[SlidePage]:
    pages: list[SlidePage] = []
    with fitz.open(stream=data, filetype="pdf") as doc:
        for i, page in enumerate(doc):
            png, w, h = _render(page)
            pages.append(SlidePage(index=i, text=page.get_text().strip(), image_png=png, width=w, height=h))
    return pages


def ingest_image(data: bytes, ext: str) -> list[SlidePage]:
    # Normalise any image to PNG; an image slide carries no extractable text.
    with fitz.open(stream=data, filetype=ext) as doc:
        png, w, h = _render(doc[0])
    return [SlidePage(index=0, text="", image_png=png, width=w, height=h)]


def _find_soffice() -> str | None:
    return shutil.which("soffice") or shutil.which("libreoffice")


def convert_to_pdf(data: bytes, ext: str) -> bytes:
    soffice = _find_soffice()
    if not soffice:
        raise ConversionError(
            "LibreOffice (soffice) is required to convert PPTX and is not installed. "
            "Install it, or export the deck to PDF and upload that."
        )
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, f"deck.{ext}")
        with open(src, "wb") as f:
            f.write(data)
        try:
            subprocess.run(
                [soffice, "--headless", "--convert-to", "pdf", "--outdir", tmp, src],
                check=True, capture_output=True, timeout=120,
            )
        except (subprocess.CalledProcessError, subprocess.TimeoutExpired) as e:
            raise ConversionError(f"LibreOffice failed to convert the deck: {e}") from e
        out = os.path.join(tmp, "deck.pdf")
        if not os.path.exists(out):
            raise ConversionError("LibreOffice produced no PDF output.")
        with open(out, "rb") as f:
            return f.read()


def ingest_slides(data: bytes, filename: str | None) -> list[SlidePage]:
    ext = _ext(filename)
    if ext == "pdf":
        return ingest_pdf(data)
    if ext in _IMAGE_EXTS:
        return ingest_image(data, ext)
    if ext in {"pptx", "ppt"}:
        return ingest_pdf(convert_to_pdf(data, ext))
    if ext == "key":
        raise UnsupportedFormatError(
            "Keynote (.key) can't be read directly — open it in Keynote and export to PDF, "
            "then upload the PDF."
        )
    raise UnsupportedFormatError(f"Unsupported slide format: .{ext or '?'} (use PDF, PPTX, or images).")
