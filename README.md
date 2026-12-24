# PAK GPT Platform

Professional AI-powered digital workspace — one platform, three apps,
one shared backend.

| Folder | What | Stack |
|---|---|---|
| `pak-gpt-next/` | Website | Next.js + TypeScript + Tailwind CSS |
| `pak-gpt-api/` | Shared backend | Python FastAPI (Gemini key server-side only) |
| `pak-gpt-flutter/` | Android app | Flutter |

## GitHub Actions
- **Build Flutter APK** — analyze + test + debug APK artifact download
  (Actions tab → latest run → Artifacts → `pak-gpt-flutter-apk`)
- **Website CI** — typecheck + production build
- **Backend CI** — pytest

## Secrets (never commit)
- Backend: `GEMINI_API_KEY` in `pak-gpt-api/.env`
- Website: Supabase URL/anon key in `pak-gpt-next/.env.local`
