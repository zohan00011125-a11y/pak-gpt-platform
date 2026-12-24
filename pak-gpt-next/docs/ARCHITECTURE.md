# PAK GPT — Architecture & Development Plan

## Platforms
1. Web: Next.js + TypeScript + Tailwind CSS (this folder)
2. Android: Flutter (later phase, separate folder `pak-gpt-flutter/`)
3. Backend: Python FastAPI (later phase, separate folder `pak-gpt-api/`)

## Data & services
- PostgreSQL via Supabase; Supabase Auth for sign-in
- Redis: later phase (cache/queues)
- AI provider keys live ONLY on the backend. Frontend never sees secret keys.

## Proposed structure
```
pak-gpt-next/            Web app (this phase)
  src/app/               Routes (App Router)
  src/components/        UI components (Sidebar, ChatShell, ...)
  src/lib/               Config, API client, Supabase client (later)
  docs/                  Architecture & plans
pak-gpt-api/             FastAPI backend (next phase)
  app/main.py, app/routers/, app/services/, app/models/, tests/
pak-gpt-flutter/         Android app (later phase)
```

## Phases
1. ✅ Web foundation: layout, sidebar, chat shell, honest "backend not connected" state
2. FastAPI backend: health endpoint, auth verification, chat endpoint (real provider)
3. Supabase Auth on web + conversation history in PostgreSQL
4. Streaming responses, file/vision tools, credits
5. Flutter Android app sharing the same backend
6. Redis, deployment (only with owner approval; no paid services without approval)
