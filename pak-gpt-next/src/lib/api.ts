import { appConfig } from "./config";

export type ChatMessage = { role: "user" | "assistant"; content: string };

export async function checkHealth(): Promise<{ ok: boolean; aiConfigured: boolean; model?: string }> {
  try {
    const res = await fetch(`${appConfig.apiBaseUrl}/health`, { cache: "no-store" });
    if (!res.ok) return { ok: false, aiConfigured: false };
    const data = await res.json();
    return { ok: data.status === "ok", aiConfigured: Boolean(data.ai_configured), model: data.model };
  } catch {
    return { ok: false, aiConfigured: false };
  }
}

export async function sendChat(messages: ChatMessage[]): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${appConfig.apiBaseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });
  } catch {
    throw new Error(`Cannot reach PAK GPT backend at ${appConfig.apiBaseUrl}. Start it with: uvicorn app.main:app --port 8000`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail ?? `Backend error (HTTP ${res.status})`);
  }
  return data.reply as string;
}
