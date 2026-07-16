from __future__ import annotations

from dataclasses import dataclass
from io import BytesIO
from typing import Tuple

import cv2
import numpy as np
from PIL import Image, ImageOps


TARGET_SIZE: Tuple[int, int] = (28, 28)


@dataclass(frozen=True)
class PreprocessResult:
    array: np.ndarray
    inverted: bool
    bbox: Tuple[int, int, int, int] | None


def _load_image(image_bytes: bytes) -> Image.Image:
    image = Image.open(BytesIO(image_bytes))
    if image.mode not in ("L", "RGB", "RGBA"):
        image = image.convert("RGBA")
    return image


def _ensure_white_digit_on_black(image: Image.Image) -> tuple[Image.Image, bool]:
    grayscale = image.convert("L")
    np_img = np.array(grayscale)
    mean_intensity = float(np.mean(np_img))
    inverted = mean_intensity > 127.0
    if inverted:
        grayscale = ImageOps.invert(grayscale)
    return grayscale, inverted


def preprocess_image_bytes(image_bytes: bytes) -> PreprocessResult:
    """Convert an arbitrary canvas/uploaded image into model-ready tensor data."""

    image = _load_image(image_bytes)
    grayscale, inverted = _ensure_white_digit_on_black(image)

    np_img = np.array(grayscale)
    _, thresh = cv2.threshold(np_img, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)

    coords = cv2.findNonZero(thresh)
    bbox = None
    if coords is not None:
        x, y, w, h = cv2.boundingRect(coords)
        bbox = (x, y, w, h)
        pad = 20
        left = max(0, x - pad)
        top = max(0, y - pad)
        right = min(thresh.shape[1], x + w + pad)
        bottom = min(thresh.shape[0], y + h + pad)
        cropped = thresh[top:bottom, left:right]
    else:
        cropped = thresh

    if cropped.size == 0:
        cropped = thresh

    resized = cv2.resize(cropped, TARGET_SIZE, interpolation=cv2.INTER_AREA)
    normalized = resized.astype("float32") / 255.0
    normalized = normalized.reshape(1, 28, 28, 1)

    return PreprocessResult(array=normalized, inverted=inverted, bbox=bbox)


def preprocess_file(path: str) -> PreprocessResult:
    with open(path, "rb") as file:
        return preprocess_image_bytes(file.read())

