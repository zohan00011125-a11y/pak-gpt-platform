from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.services import gemini

router = APIRouter(prefix="/api", tags=["chat"])

class ChatMessage(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=20000)

class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=50)

class ChatResponse(BaseModel):
    reply: str

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    try:
        reply = await gemini.chat([m.model_dump() for m in request.messages])
    except gemini.GeminiNotConfigured as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except gemini.GeminiError as exc:
        raise HTTPException(
            status_code=502 if exc.status >= 500 else exc.status,
            detail=f"Gemini API error (HTTP {exc.status}, model {exc.model}): {exc.message}",
        ) from exc
    return ChatResponse(reply=reply)
