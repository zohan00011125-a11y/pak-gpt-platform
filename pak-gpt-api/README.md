# PAK GPT API (FastAPI backend)

Shared backend for the PAK GPT web app (Next.js) and Android app (Flutter, later).
Secret AI keys live ONLY here on the server — never in frontend code.

## Setup
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # put your own GEMINI_API_KEY (AQ. or AIza) in .env
uvicorn app.main:app --reload --port 8000
```

## Endpoints
- `GET /health` — status, version, whether AI is configured, current model
- `POST /api/chat` — body `{"messages":[{"role":"user","content":"Hello"}]}`
  returns `{"reply":"..."}`. Without a server key it returns an honest
  `503` (no fake AI responses). Google errors are surfaced exactly.

## Model
Default `gemini-3.5-flash-lite`, fallbacks `gemini-3.8-flash`,
`gemini-4-hydrogen`, `gemini-3.1-flash-lite` (only on model-unavailable /
quota / server errors; bad-key errors stop immediately).

## Tests
```bash
pip install -r requirements-dev.txt
pytest -q
```

## Next phases
Supabase Auth verification, PostgreSQL conversation history, streaming,
credits/rate limits, Redis cache. No deployment or paid service without
the owner's approval.
