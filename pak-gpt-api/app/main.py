from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app import config
from app.routers.chat import router as chat_router

app = FastAPI(title="PAK GPT API", version="0.2.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)

app.include_router(chat_router)

@app.get("/health")
def health() -> dict:
    return {
        "status": "ok",
        "service": "pak-gpt-api",
        "version": app.version,
        "ai_configured": bool(config.GEMINI_API_KEY),
        "model": config.GEMINI_MODEL,
    }
