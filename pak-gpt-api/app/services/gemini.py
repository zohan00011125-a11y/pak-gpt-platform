import httpx
from app import config

ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"

class GeminiNotConfigured(Exception):
    pass

class GeminiError(Exception):
    def __init__(self, status: int, message: str, model: str):
        super().__init__(message)
        self.status = status
        self.message = message
        self.model = model

async def chat(messages: list[dict]) -> str:
    """Call Gemini server-side. The API key never leaves this backend."""
    if not config.GEMINI_API_KEY:
        raise GeminiNotConfigured(
            "GEMINI_API_KEY is not set on the server. Add it to pak-gpt-api/.env and restart."
        )
    models = [config.GEMINI_MODEL] + [m for m in config.GEMINI_FALLBACK_MODELS if m != config.GEMINI_MODEL]
    contents = [
        {"role": "model" if m["role"] == "assistant" else "user", "parts": [{"text": m["content"]}]}
        for m in messages
    ]
    last_error: GeminiError | None = None
    async with httpx.AsyncClient(timeout=60) as client:
        for model in models:
            try:
                response = await client.post(
                    ENDPOINT.format(model=model),
                    headers={"Content-Type": "application/json", "x-goog-api-key": config.GEMINI_API_KEY},
                    json={
                        "systemInstruction": {"parts": [{"text": "You are PAK GPT, a helpful AI assistant. Reply in the user's language."}]},
                        "contents": contents,
                    },
                )
            except httpx.HTTPError as exc:
                raise GeminiError(502, f"Network error calling Gemini ({model}): {exc}", model) from exc
            data = response.json() if response.content else {}
            if response.is_success:
                parts = (data.get("candidates") or [{}])[0].get("content", {}).get("parts", [])
                text = "".join(p.get("text", "") for p in parts).strip()
                if text:
                    return text
                last_error = GeminiError(502, f"Gemini returned an empty reply (model {model})", model)
                continue
            api_message = (data.get("error") or {}).get("message") or response.reason_phrase
            last_error = GeminiError(response.status_code, api_message, model)
            # Only try the next model when this model is unavailable/overloaded.
            # A bad key fails on every model, so surface its exact error now.
            model_problem = response.status_code in (404, 429) or response.status_code >= 500 or any(
                word in api_message.lower() for word in ("not found", "not supported", "not available", "overloaded", "quota")
            )
            if not model_problem:
                raise last_error
    assert last_error is not None
    raise last_error
