"""
Tests for the Gaming Thumbnail Generator backend API.
"""

import io
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from main import app, create_background, image_to_base64


client = TestClient(app)


def create_test_image(width: int = 200, height: int = 200, color: str = "red") -> bytes:
    """Factory: create a test image as bytes."""
    img = Image.new("RGB", (width, height), color)
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    buffer.seek(0)
    return buffer.getvalue()


class TestHealthCheck:
    """Health check endpoint tests."""

    def test_returns_ok_status(self):
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        assert data["service"] == "thumbnail-generator"


class TestImageToBase64:
    """Unit tests for image_to_base64 utility."""

    def test_converts_png_image(self):
        img = Image.new("RGB", (10, 10), "blue")
        result = image_to_base64(img, "PNG")
        assert isinstance(result, str)
        assert len(result) > 0

    def test_converts_jpeg_image(self):
        img = Image.new("RGB", (10, 10), "green")
        result = image_to_base64(img, "JPEG")
        assert isinstance(result, str)
        assert len(result) > 0


class TestCreateBackground:
    """Unit tests for background processing."""

    def test_applies_blur_and_darkening(self):
        image_data = create_test_image()
        result = create_background(image_data, blur_radius=5, brightness=0.5)
        assert result.mode == "RGB"
        assert result.size == (200, 200)

    def test_custom_blur_radius(self):
        image_data = create_test_image()
        result = create_background(image_data, blur_radius=20, brightness=1.0)
        assert result.size == (200, 200)

    def test_full_brightness_preserves_dimensions(self):
        image_data = create_test_image(300, 150)
        result = create_background(image_data, blur_radius=1, brightness=1.0)
        assert result.size == (300, 150)


class TestProcessImageEndpoint:
    """Integration tests for /process-image endpoint."""

    def test_rejects_invalid_content_type(self):
        response = client.post(
            "/process-image",
            files={"file": ("test.txt", b"not an image", "text/plain")},
        )
        assert response.status_code == 400
        assert "Invalid file type" in response.json()["detail"]

    def test_rejects_oversized_file(self):
        large_data = b"x" * (21 * 1024 * 1024)  # 21MB
        response = client.post(
            "/process-image",
            files={"file": ("large.png", large_data, "image/png")},
        )
        assert response.status_code == 400
        assert "too large" in response.json()["detail"]

    def test_processes_valid_image(self):
        image_data = create_test_image()
        response = client.post(
            "/process-image",
            files={"file": ("test.png", image_data, "image/png")},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "subject" in data
        assert "background" in data
        assert data["originalWidth"] == 200
        assert data["originalHeight"] == 200

    def test_accepts_jpeg_images(self):
        img = Image.new("RGB", (100, 100), "purple")
        buffer = io.BytesIO()
        img.save(buffer, format="JPEG")
        buffer.seek(0)

        response = client.post(
            "/process-image",
            files={"file": ("test.jpg", buffer.getvalue(), "image/jpeg")},
        )
        assert response.status_code == 200
        assert response.json()["success"] is True

    def test_accepts_custom_blur_and_brightness(self):
        image_data = create_test_image()
        response = client.post(
            "/process-image?blur_radius=20&brightness=0.3",
            files={"file": ("test.png", image_data, "image/png")},
        )
        assert response.status_code == 200
        assert response.json()["success"] is True
