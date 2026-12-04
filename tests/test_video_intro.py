"""
Tests for the Falcon Eye website entrance video animation.
Verifies the video asset, markup integration in root and frontend index.html,
static serving via FastAPI, and preservation of the existing website.
"""

import os
from fastapi.testclient import TestClient

from backend.app import app


BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")


def test_entrance_video_assets_exist():
    root_video = os.path.join(BASE_DIR, "Falcon_Eye_cleaned.mp4")
    frontend_video = os.path.join(FRONTEND_DIR, "assets", "video", "Falcon_Eye_cleaned.mp4")
    assert os.path.exists(root_video), "Root Falcon_Eye_cleaned.mp4 missing"
    assert os.path.exists(frontend_video), "Frontend Falcon_Eye_cleaned.mp4 missing"
    assert os.path.getsize(root_video) == os.path.getsize(frontend_video)
    assert os.path.getsize(frontend_video) > 100_000


def test_video_intro_markup_and_existing_site_preserved():
    for rel_path, expected_css, expected_src, expected_js in [
        (
            "index.html",
            "./frontend/css/video_intro.css",
            "./frontend/assets/video/Falcon_Eye_cleaned.mp4",
            "./frontend/js/video_intro.js",
        ),
        (
            os.path.join("frontend", "index.html"),
            "./css/video_intro.css",
            "./assets/video/Falcon_Eye_cleaned.mp4",
            "./js/video_intro.js",
        ),
    ]:
        path = os.path.join(BASE_DIR, rel_path)
        with open(path, "r", encoding="utf-8") as f:
            html = f.read()

        assert expected_css in html
        assert 'id="falcon-video-intro"' in html
        assert 'id="falcon-intro-video"' in html
        assert 'id="falcon-audio-unlock"' in html
        assert '<video id="falcon-intro-video" autoplay muted' not in html
        assert expected_src in html
        assert expected_js in html

        # Existing website container remains intact
        assert 'id="app-container" class="sidebar-collapsed"' in html
        assert 'id="view-command-center"' in html


def test_video_served_by_fastapi():
    client = TestClient(app)

    home_resp = client.get("/")
    assert home_resp.status_code == 200
    assert 'id="falcon-video-intro"' in home_resp.text
    assert 'Falcon_Eye_cleaned.mp4' in home_resp.text

    video_resp = client.get("/frontend/assets/video/Falcon_Eye_cleaned.mp4")
    assert video_resp.status_code == 200
    assert len(video_resp.content) > 100_000
