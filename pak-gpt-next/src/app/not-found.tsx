import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center bg-navy-950 px-5 text-center text-slate-100">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="mt-2 text-sm text-slate-400">This page does not exist in PAK GPT.</p>
      <Link href="/" className="mt-6 rounded-xl bg-gradient-to-r from-accent-purple to-accent-blue px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90">
        Back to workspace
      </Link>
    </div>
  );
}
