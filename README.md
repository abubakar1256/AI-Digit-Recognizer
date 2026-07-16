# AI Digit Recognizer

An end-to-end handwritten digit recognition app built with React, FastAPI, and a CNN trained on MNIST.

## Features

- 280x280 drawing canvas with touch support
- Predict, clear, auto-predict, upload, and download controls
- Top-3 predictions with confidence scores
- Animated neural-network visualization
- Prediction history, brush controls, and theme toggle

## Project Structure

```text
ai-digit-recognizer/
  frontend/
  backend/
  requirements.txt
  README.md
```

## Backend Setup

1. Create and activate a Python virtual environment.
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Train the model:

```bash
python backend/train.py
```

This generates:

- `backend/model/model.keras`
- `backend/model/training_artifacts.json`

4. Start the API:

```bash
uvicorn backend.app:app --reload --host 0.0.0.0 --port 8000
```

Health check:

- `GET http://localhost:8000/`

Prediction endpoint:

- `POST http://localhost:8000/predict`

Request body:

```json
{
  "image": "data:image/png;base64,..."
}
```

## Frontend Setup

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Configure the API URL if needed:

```bash
Copy-Item .env.example .env
```

3. Run the app:

```bash
npm run dev
```

By default, the app expects the API at `http://localhost:8000`.

## Environment Variables

Backend:

- `CORS_ORIGINS` - comma-separated list of allowed frontend origins

Frontend:

- `VITE_API_URL` - backend base URL

## Keyboard Shortcuts

- `P` predict
- `C` clear
- `A` toggle auto-predict
- `+` / `-` brush size

## Notes

- The model is trained on MNIST and saved as `backend/model/model.keras`.
- If the model file is missing, the API returns a helpful error telling you to run training first.
