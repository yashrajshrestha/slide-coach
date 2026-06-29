"""Slide ingestion — PDF/image render + text via PyMuPDF; PPTX via LibreOffice; KEY guided."""
import fitz  # PyMuPDF
import pytest

from app.ingest.slides import ingest_slides, ingest_pdf, UnsupportedFormatError, ConversionError


def make_pdf(page_texts):
    doc = fitz.open()
    for txt in page_texts:
        page = doc.new_page(width=960, height=540)  # 16:9
        page.insert_text((72, 72), txt, fontsize=24)
    data = doc.tobytes()
    doc.close()
    return data


def make_png():
    doc = fitz.open()
    doc.new_page(width=200, height=200)
    png = doc[0].get_pixmap().tobytes("png")
    doc.close()
    return png


def test_ingest_pdf_extracts_text_per_page():
    data = make_pdf(["Problem: empty miles", "Solution: AI dispatcher"])
    pages = ingest_pdf(data)
    assert len(pages) == 2
    assert "empty miles" in pages[0].text
    assert "AI dispatcher" in pages[1].text
    assert pages[0].index == 0 and pages[1].index == 1


def test_ingest_pdf_renders_png_image():
    pages = ingest_pdf(make_pdf(["hello"]))
    img = pages[0].image_png
    assert img[:8] == b"\x89PNG\r\n\x1a\n"   # PNG magic number
    assert pages[0].width > 0 and pages[0].height > 0


def test_ingest_slides_dispatches_pdf_by_filename():
    pages = ingest_slides(make_pdf(["one", "two", "three"]), "deck.pdf")
    assert len(pages) == 3


def test_image_upload_is_one_page_with_empty_text():
    pages = ingest_slides(make_png(), "slide1.png")
    assert len(pages) == 1
    assert pages[0].text == ""
    assert pages[0].image_png[:8] == b"\x89PNG\r\n\x1a\n"


def test_keynote_raises_guided_error():
    with pytest.raises(UnsupportedFormatError) as e:
        ingest_slides(b"\x00\x00", "pitch.key")
    assert "PDF" in str(e.value)  # tells the user to export to PDF


def test_pptx_without_libreoffice_raises_conversion_error(monkeypatch):
    # Simulate LibreOffice not installed: convert step should fail loudly, not silently.
    monkeypatch.setattr("app.ingest.slides._find_soffice", lambda: None)
    with pytest.raises(ConversionError):
        ingest_slides(b"PK\x03\x04fake-pptx", "deck.pptx")
