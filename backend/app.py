from __future__ import annotations

import base64
import os
from functools import lru_cache
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

try:
    from .predict import MODEL_PATH, predict_image_bytes
except ImportError:  # pragma: no cover
    from predict import MODEL_PATH, predict_image_bytes


class PredictRequest(BaseModel):
    image: str = Field(..., description="Base64 data URL or raw base64 image string")


class PredictResponse(BaseModel):
    digit: int
    confidence: float
    probabilities: list[float]
    top_predictions: list[dict[str, float | int]]
    inverted: bool
    bbox: tuple[int, int, int, int] | None


@lru_cache(maxsize=1)
def get_allowed_origins() -> list[str]:
    raw = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


app = FastAPI(
    title="AI Digit Recognizer API",
    version="1.0.0",
    description="FastAPI backend for handwritten digit recognition.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_allowed_origins(),
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _decode_image(image_string: str) -> bytes:
    if "," in image_string and image_string.startswith("data:"):
        image_string = image_string.split(",", 1)[1]
    try:
        return base64.b64decode(image_string, validate=True)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail="Invalid image payload") from exc


@app.get("/")
def health_check() -> dict[str, Any]:
    return {
        "status": "ok",
        "model_path": str(MODEL_PATH),
        "model_exists": MODEL_PATH.exists(),
    }


@app.post("/predict", response_model=PredictResponse)
def predict(payload: PredictRequest) -> dict[str, Any]:
    image_bytes = _decode_image(payload.image)
    try:
        return predict_image_bytes(image_bytes)
    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=500, detail=f"Prediction failed: {exc}") from exc
