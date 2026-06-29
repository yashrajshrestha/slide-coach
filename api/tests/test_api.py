from tests.conftest import VTT


def _create(client, pdf_bytes, device="devA", title="Northwind", n_slides=2, transcript=VTT):
    files = [("slides", (f"deck.pdf", pdf_bytes(["Problem " * 1, "Solution " * 1][:n_slides] or ["x"]), "application/pdf"))]
    if transcript is not None:
        files.append(("transcript", ("talk.vtt", transcript.encode(), "text/vtt")))
    return client.post("/api/sessions", data={"deviceId": device, "title": title}, files=files)


def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_create_session_ingests_and_persists(client, pdf_bytes):
    r = _create(client, pdf_bytes)
    assert r.status_code == 201, r.text
    body = r.json()
    assert body["title"] == "Northwind"
    assert body["deviceId"] == "devA"
    assert body["slideCount"] == 2
    assert len(body["lines"]) == 2
    # metrics derived from the timed VTT
    assert body["metrics"]["words"] > 0
    assert body["metrics"]["wpm"] is not None
    assert body["metrics"]["fillers"] >= 1   # "um" in the VTT


def test_get_session_returns_slides_and_lines(client, pdf_bytes):
    sid = _create(client, pdf_bytes).json()["id"]
    r = client.get(f"/api/sessions/{sid}")
    assert r.status_code == 200
    body = r.json()
    assert len(body["slides"]) == 2
    assert body["slides"][0]["imageUrl"].endswith("/image")
    assert "Problem" in body["slides"][0]["text"]
    assert body["lines"][0]["start"] == 0.0


def test_list_sessions_scoped_by_device(client, pdf_bytes):
    _create(client, pdf_bytes, device="devA")
    _create(client, pdf_bytes, device="devA")
    _create(client, pdf_bytes, device="devB")
    assert len(client.get("/api/sessions", params={"deviceId": "devA"}).json()) == 2
    assert len(client.get("/api/sessions", params={"deviceId": "devB"}).json()) == 1
    assert len(client.get("/api/sessions", params={"deviceId": "ghost"}).json()) == 0


def test_slide_image_served_as_png(client, pdf_bytes):
    body = _create(client, pdf_bytes).json()
    url = body["slides"][0]["imageUrl"]
    r = client.get(url)
    assert r.status_code == 200
    assert r.headers["content-type"] == "image/png"
    assert r.content[:8] == b"\x89PNG\r\n\x1a\n"


def test_plain_text_transcript_degrades_pacing(client, pdf_bytes):
    files = [("slides", ("deck.pdf", pdf_bytes(["a", "b"]), "application/pdf"))]
    r = client.post(
        "/api/sessions",
        data={"deviceId": "devA", "title": "T", "transcript_text": "Just some plain words here with no timing."},
        files=files,
    )
    assert r.status_code == 201, r.text
    assert r.json()["metrics"]["wpm"] is None    # no timing -> no WPM
    assert r.json()["metrics"]["words"] == 8


def test_unsupported_slide_returns_400(client, pdf_bytes):
    files = [("slides", ("pitch.key", b"\x00\x00", "application/octet-stream"))]
    r = client.post("/api/sessions", data={"deviceId": "devA", "title": "T"}, files=files)
    assert r.status_code == 400
    assert "PDF" in r.json()["detail"]
