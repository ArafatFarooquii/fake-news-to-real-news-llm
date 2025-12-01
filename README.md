# Fake News → Real News Transformer

This repo contains the Fake→Real News Transformer (FastAPI backend + frontend) which uses the Gemini API.

## Quick start

1. Create `.env` with `GEMINI_API_KEY=YOUR_KEY`
2. Create and activate venv
3. `pip install -r requirements.txt`
4. `uvicorn src.app:app --reload --host 127.0.0.1 --port 8000`
