"""
Gaming Thumbnail Generator — Backend API
Processes images by removing backgrounds and creating blurred/darkened versions.
"""

import base64
import io
from typing import Any

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageFilter, ImageEnhance, ImageOps
from rembg import remove, new_session

# Pre-load the robust U2Net model
# We use u2net because it's more stable for "solid" character masks
# and avoids creating "holes" or stains in shadowed areas.
session = new_session("u2net")

app = FastAPI(
    title="Gaming Thumbnail Generator API",
    description="AI-powered image processing for gaming thumbnails",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MAX_FILE_SIZE_MB = 20
ALLOWED_CONTENT_TYPES = {"image/png", "image/jpeg", "image/webp"}


def image_to_base64(img: Image.Image, format: str = "PNG") -> str:
    """Convert a PIL Image to a base64-encoded string."""
    buffer = io.BytesIO()
    img.save(buffer, format=format)
    buffer.seek(0)
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


def create_subject(input_data: bytes) -> Image.Image:
    """Remove background with 'Pro-Compositing' technique (Solid Mask + Manual Softening)."""
    # 1. Load original image - ensure RGBA to preserve 100% color fidelity
    original_img = Image.open(io.BytesIO(input_data)).convert("RGBA")
    
    # 2. Extract ONLY a clear, solid mask from rembg
    # We disable alpha_matting to prevent the AI from creating semi-transparent 
    # "stains" (spots) on the character's face/body during shadows.
    mask_data = remove(
        input_data,
        session=session,
        only_mask=True,
        post_process_mask=True
    )
    
    # 3. Process the mask manually for professional results
    mask = Image.open(io.BytesIO(mask_data)).convert("L")
    
    # Erode: Shrink the mask slightly (1-2 pixels) to completely hide any 
    # background halo that might remain at the edges.
    mask = mask.filter(ImageFilter.MinFilter(3))
    
    # Soften: Apply a Gaussian blur to create a high-quality soft-edge transition
    # A radius of 1.2 provides a professional, smooth "cutout" look.
    mask = mask.filter(ImageFilter.GaussianBlur(radius=1.2))
    
    # 4. Composite the mask onto the original RGB data
    original_img.putalpha(mask)
    
    return original_img


def create_background(
    input_data: bytes,
    blur_radius: int = 10,
    brightness: float = 0.5,
) -> Image.Image:
    """Create a blurred and darkened version of the original image."""
    img = Image.open(io.BytesIO(input_data)).convert("RGB")
    blurred = img.filter(ImageFilter.GaussianBlur(radius=blur_radius))
    enhancer = ImageEnhance.Brightness(blurred)
    darkened = enhancer.enhance(brightness)
    return darkened


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Health check endpoint."""
    return {"status": "ok", "service": "thumbnail-generator"}


@app.post("/process-image")
async def process_image(
    file: UploadFile = File(...),
    blur_radius: int = 10,
    brightness: float = 0.5,
) -> dict[str, Any]:
    """
    Process a gaming screenshot into thumbnail components.

    Returns the subject (character with transparent background) and
    the processed background (blurred + darkened) as base64-encoded images.
    """
    if file.content_type not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type: {file.content_type}. Allowed: {ALLOWED_CONTENT_TYPES}",
        )

    input_data = await file.read()

    file_size_mb = len(input_data) / (1024 * 1024)
    if file_size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=400,
            detail=f"File too large: {file_size_mb:.1f}MB. Max: {MAX_FILE_SIZE_MB}MB",
        )

    try:
        subject = create_subject(input_data)
        background = create_background(input_data, blur_radius, brightness)

        original = Image.open(io.BytesIO(input_data))
        width, height = original.size

        return {
            "success": True,
            "subject": image_to_base64(subject, "PNG"),
            "background": image_to_base64(background, "JPEG"),
            "originalWidth": width,
            "originalHeight": height,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Image processing failed: {str(e)}",
        )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
