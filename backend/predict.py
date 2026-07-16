from __future__ import annotations

from functools import lru_cache
import json
from argparse import ArgumentParser
from pathlib import Path
from typing import Any

import numpy as np
import tensorflow as tf

try:
    from .preprocess import preprocess_image_bytes
except ImportError:  # pragma: no cover
    from preprocess import preprocess_image_bytes


MODEL_PATH = Path(__file__).resolve().parent / "model" / "model.keras"


@lru_cache(maxsize=1)
def load_model() -> tf.keras.Model:
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model file not found at {MODEL_PATH}. Run backend/train.py first."
        )
    return tf.keras.models.load_model(MODEL_PATH)


def predict_image_bytes(image_bytes: bytes) -> dict[str, Any]:
    preprocess_result = preprocess_image_bytes(image_bytes)
    model = load_model()
    probabilities = model.predict(preprocess_result.array, verbose=0)[0]
    probabilities = probabilities.astype(np.float64)

    top_indices = np.argsort(probabilities)[::-1]
    digit = int(top_indices[0])
    confidence = float(probabilities[digit] * 100.0)
    top_predictions = [
        {"digit": int(index), "confidence": float(probabilities[index] * 100.0)}
        for index in top_indices[:3]
    ]

    return {
        "digit": digit,
        "confidence": round(confidence, 2),
        "probabilities": [float(value * 100.0) for value in probabilities],
        "top_predictions": top_predictions,
        "inverted": preprocess_result.inverted,
        "bbox": preprocess_result.bbox,
    }


def _main() -> None:
    parser = ArgumentParser(description="Predict a handwritten digit from an image file.")
    parser.add_argument("image_path", help="Path to the input image")
    args = parser.parse_args()

    with open(args.image_path, "rb") as file:
        result = predict_image_bytes(file.read())
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    _main()
