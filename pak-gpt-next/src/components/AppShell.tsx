"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { checkHealth, sendChat, type ChatMessage } from "@/lib/api";
import { getSupabase, supabaseConfigured } from "@/lib/supabase";

type Conversation = { id: string; title: string; createdAt: number; messages: ChatMessage[] };

const STORAGE_KEY = "pakgpt-web-conversations";
const SUGGESTIONS = [
  "Write & explain a topic simply",
  "Build an app step by step",
  "Learn English speaking",
  "Plan a business project",
];

export default function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [language, setLanguage] = useState("English");
  const [sending, setSending] = useState(false);
  const [backend, setBackend] = useState<{ ok: boolean; aiConfigured: boolean; model?: string } | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as Conversation[];
      setConversations(Array.isArray(saved) ? saved : []);
      setLanguage(localStorage.getItem("pakgpt-web-language") ?? "English");
      checkHealth().then(setBackend);
      const sb = getSupabase();
      if (sb) {
        sb.auth.getSession().then(({ data }) => setUserEmail(data.session?.user.email ?? null));
        sb.auth.onAuthStateChange((_e, session) => setUserEmail(session?.user.email ?? null));
      }
    } catch { /* fresh start */ }
  }, []);

  const persist = (items: Conversation[]) => {
    setConversations(items);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  };

  const newChat = () => {
    const item: Conversation = { id: crypto.randomUUID(), title: "New conversation", createdAt: Date.now(), messages: [] };
    persist([item, ...conversations]);
    setActiveId(item.id);
    setDraft("");
    setNotice("");
    setSidebarOpen(false);
  };

  const sendMessage = async () => {
    const text = draft.trim();
    if (!text || sending) return;
    let convId = activeId;
    let items = conversations;
    if (!convId) {
      const item: Conversation = { id: crypto.randomUUID(), title: text.slice(0, 60), createdAt: Date.now(), messages: [] };
      items = [item, ...items];
      convId = item.id;
      setActiveId(convId);
    }
    const current = items.find((c) => c.id === convId)!;
    const history: ChatMessage[] = [...(current.messages ?? []), { role: "user", content: text }];
    items = items.map((c) => (c.id === convId ? { ...c, title: c.messages?.length ? c.title : text.slice(0, 60), messages: history } : c));
    persist(items);
    setDraft("");
    setNotice("");
    setSending(true);
    try {
      const reply = await sendChat(history.slice(-50));
      const withReply = items.map((c) => (c.id === convId ? { ...c, messages: [...history, { role: "assistant" as const, content: reply }] } : c));
      persist(withReply);
      setBackend((b) => ({ ok: true, aiConfigured: true, model: b?.model }));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      checkHealth().then(setBackend);
      const sb = getSupabase();
      if (sb) {
        sb.auth.getSession().then(({ data }) => setUserEmail(data.session?.user.email ?? null));
        sb.auth.onAuthStateChange((_e, session) => setUserEmail(session?.user.email ?? null));
      }
    } finally {
      setSending(false);
    }
  };

  const handleAuth = async (mode: "in" | "up") => {
    const sb = getSupabase();
    if (!sb) { setNotice("Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."); return; }
    setAuthBusy(true);
    try {
      const { error } = mode === "in"
        ? await sb.auth.signInWithPassword({ email: authEmail, password: authPassword })
        : await sb.auth.signUp({ email: authEmail, password: authPassword });
      if (error) throw error;
      setAuthOpen(false);
      setNotice(mode === "up" ? "Account created. If email confirmation is on, check your inbox, then sign in." : "Signed in successfully.");
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Authentication failed.");
    } finally { setAuthBusy(false); }
  };

  const signOut = async () => { await getSupabase()?.auth.signOut(); setUserEmail(null); };

  const visible = useMemo(
    () => conversations.filter((c) => c.title.toLowerCase().includes(search.toLowerCase())),
    [conversations, search],
  );
  const active = conversations.find((c) => c.id === activeId);

  const sidebar = (
    <aside className="flex h-full w-72 shrink-0 flex-col border-r border-white/10 bg-navy-900">
      <div className="p-5">
        <div className="text-xl font-bold tracking-tight">
          PAK <span className="bg-gradient-to-r from-accent-purple to-accent-blue bg-clip-text text-transparent">GPT</span>
        </div>
        <p className="mt-1 text-xs text-slate-400">AI Digital Workspace</p>
      </div>
      <div className="space-y-3 px-4">
        <button onClick={newChat} className="w-full rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
          + New Chat
        </button>
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search conversations…"
          className="w-full rounded-xl border border-white/10 bg-navy-800/70 px-3 py-2 text-sm outline-none placeholder:text-slate-500 focus:border-accent-purple/60" />
      </div>
      <nav className="mt-6 flex-1 overflow-y-auto px-4" aria-label="Conversation history">
        <p className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Recent</p>
        {visible.length === 0 ? (
          <p className="mt-3 px-2 text-sm text-slate-500">No conversations yet.</p>
        ) : (
          <ul className="mt-2 space-y-1">
            {visible.map((c) => (
              <li key={c.id}>
                <button onClick={() => { setActiveId(c.id); setSidebarOpen(false); }}
                  className={`w-full truncate rounded-lg px-3 py-2 text-left text-sm transition ${c.id === activeId ? "bg-white/10 text-white" : "text-slate-300 hover:bg-white/5"}`}>
                  {c.title}
                </button>
              </li>
            ))}
          </ul>
        )}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-accent-purple to-accent-blue text-sm font-bold text-white">M</div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{userEmail ?? "Guest"}</p>
            {userEmail ? (
              <button onClick={() => void signOut()} className="text-xs text-slate-400 hover:text-white">Sign out</button>
            ) : (
              <button onClick={() => setAuthOpen(true)} className="text-xs text-accent-blue hover:underline">
                {supabaseConfigured() ? "Sign in to sync" : "Sign in (setup needed)"}
              </button>
            )}
          </div>
          <button onClick={() => setSettingsOpen(true)} className="ml-auto text-slate-400 transition hover:text-white" aria-label="Open settings">⚙️</button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="flex h-dvh bg-navy-950 text-slate-100">
      <div className="hidden md:block">{sidebar}</div>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button aria-label="Close sidebar" className="absolute inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="absolute inset-y-0 left-0">{sidebar}</div>
        </div>
      )}

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <button className="rounded-lg border border-white/10 px-3 py-2 text-sm md:hidden" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar">☰</button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold">{active?.title ?? "New conversation"}</h1>
            <p className="text-xs text-slate-500">Secure AI chat foundation</p>
          </div>
          <span className={`ml-auto shrink-0 rounded-full border px-3 py-1 text-xs font-medium ${backend?.aiConfigured ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300" : "border-amber-400/30 bg-amber-400/10 text-amber-300"}`}>
            {backend === null ? "Checking backend…" : backend.aiConfigured ? `Live AI ON${backend.model ? ` · ${backend.model}` : ""}` : backend.ok ? "Backend ON · add server key" : "Backend offline"}
          </span>
        </header>

        <section ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-8">
          {active?.messages?.length ? (
            <div className="mx-auto w-full max-w-3xl space-y-4">
              {active.messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${m.role === "user" ? "bg-gradient-to-r from-accent-purple to-accent-blue text-white" : "border border-white/10 bg-navy-800/70 text-slate-100"}`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {sending && <p className="animate-pulse text-sm text-slate-400">PAK GPT is thinking…</p>}
              {notice && <p className="rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{notice}</p>}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <div className="w-full max-w-xl text-center">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What can I create for you?</h2>
                <p className="mt-3 text-sm leading-6 text-slate-400">
                  Ask anything below. Answers come live from the PAK GPT backend —
                  if it is offline or the server key is missing, the exact reason is shown.
                </p>
                <div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
                  {SUGGESTIONS.map((item) => (
                    <button key={item} onClick={() => setDraft(item)}
                      className="rounded-2xl border border-white/10 bg-navy-800/60 p-4 text-sm text-slate-300 transition hover:border-accent-purple/50 hover:text-white">
                      {item}
                    </button>
                  ))}
                </div>
                {notice && <p className="mt-6 rounded-xl border border-red-400/30 bg-red-400/10 p-3 text-sm text-red-200">{notice}</p>}
              </div>
            </div>
          )}
        </section>

        <footer className="border-t border-white/10 px-5 py-4">
          <div className="mx-auto flex max-w-3xl items-end gap-3 rounded-2xl border border-white/10 bg-navy-800/70 p-3 focus-within:border-accent-purple/60">
            <textarea rows={1} value={draft} onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }}
              placeholder="Message PAK GPT…"
              className="max-h-32 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-slate-500" />
            <button onClick={() => void sendMessage()} disabled={!draft.trim() || sending}
              className="rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue px-4 py-2.5 text-sm font-semibold text-white transition enabled:hover:opacity-90 disabled:opacity-50">
              {sending ? "Sending…" : "Send"}
            </button>
          </div>
          <p className="mt-2 text-center text-xs text-slate-600">PAK GPT can make mistakes. Verify important information.</p>
        </footer>
      </main>

      {authOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button aria-label="Close sign in" className="absolute inset-0 bg-black/60" onClick={() => setAuthOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-navy-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold">Sign in to PAK GPT</h3>
            <p className="mt-1 text-xs text-slate-500">Sync conversations across devices with Supabase Auth.</p>
            <input type="email" value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="Email"
              className="mt-5 w-full rounded-xl border border-white/10 bg-navy-800 px-3 py-2.5 text-sm outline-none placeholder:text-slate-500" />
            <input type="password" value={authPassword} onChange={(e) => setAuthPassword(e.target.value)} placeholder="Password"
              className="mt-3 w-full rounded-xl border border-white/10 bg-navy-800 px-3 py-2.5 text-sm outline-none placeholder:text-slate-500" />
            <button disabled={authBusy || !authEmail || !authPassword} onClick={() => void handleAuth("in")}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
              {authBusy ? "Please wait…" : "Sign in"}
            </button>
            <button disabled={authBusy || !authEmail || !authPassword} onClick={() => void handleAuth("up")}
              className="mt-3 w-full rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/5 disabled:opacity-50">
              Create account
            </button>
            {!supabaseConfigured() && (
              <p className="mt-4 text-xs leading-5 text-amber-300">Setup needed: create a free Supabase project, run supabase/schema.sql, then add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.</p>
            )}
          </div>
        </div>
      )}

      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button aria-label="Close settings" className="absolute inset-0 bg-black/60" onClick={() => setSettingsOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-white/10 bg-navy-900 p-6 shadow-2xl">
            <h3 className="text-lg font-semibold">Settings</h3>
            <label className="mt-5 block text-sm text-slate-300">Interface language</label>
            <select value={language}
              onChange={(e) => { setLanguage(e.target.value); localStorage.setItem("pakgpt-web-language", e.target.value); }}
              className="mt-2 w-full rounded-xl border border-white/10 bg-navy-800 px-3 py-2.5 text-sm outline-none">
              {["English", "Urdu", "Roman Urdu", "Hindi", "Arabic"].map((l) => <option key={l}>{l}</option>)}
            </select>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Account, sync and AI model settings will appear after Supabase Auth and the
              FastAPI backend are connected. Secret keys never live in the frontend.
            </p>
            <button onClick={() => setSettingsOpen(false)}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90">
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
