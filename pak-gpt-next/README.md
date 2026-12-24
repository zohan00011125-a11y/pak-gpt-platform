# PAK GPT Web

Professional AI-powered digital workspace — web foundation.

## Stack
Next.js (App Router) · TypeScript · Tailwind CSS v4

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in your own values
npm run dev                  # http://localhost:3000
```

## Checks
```bash
npm run typecheck
npm run build
```

## Status
Connected to the FastAPI backend (`pak-gpt-api`): live chat with message
bubbles, thinking indicator, exact backend/Google errors shown on screen,
backend health badge (Live AI ON / add server key / offline), searchable
conversation history with full messages saved locally, mobile sidebar
drawer, prompt suggestions, settings dialog, loading and 404 pages.
Start the backend on port 8000 and put GEMINI_API_KEY in its .env.

See `docs/ARCHITECTURE.md` for the full plan (FastAPI backend, Supabase
Auth/PostgreSQL, Flutter Android in later phases).

## Rules
- Never put secret API keys in frontend code or commit them.
- Do not deploy or buy paid services without the owner's approval.

## Supabase Auth + cloud history (Phase 3)
1. Create a free project at supabase.com (owner account).
2. In the Supabase SQL editor, run `supabase/schema.sql`
   (conversations + messages tables with row-level security).
3. Copy Project URL + anon public key into `.env.local`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Restart `npm run dev`. Sign in from the sidebar profile area.
The anon key is publishable; RLS ensures users only see their own data.
Never put the service-role key in frontend code.
