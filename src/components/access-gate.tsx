"use client";

import { FormEvent, ReactNode, useEffect, useState } from "react";
import { useTheme } from "@/components/theme-provider";

const STORAGE_KEY = "focustrack-access-granted";

export function AccessGate({ children }: { children: ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const [input, setInput] = useState("");
  const [granted, setGranted] = useState(false);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setGranted(window.localStorage.getItem(STORAGE_KEY) === "true");
      setReady(true);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const expectedKey = process.env.NEXT_PUBLIC_APP_KEY;

    if (!expectedKey || input !== expectedKey) {
      setError("Access denied. Check your key and try again.");
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, "true");
    setGranted(true);
    setError("");
    setInput("");
  };

  if (!ready) {
    return <div className="flex min-h-screen items-center justify-center bg-[var(--background)] text-sm text-[var(--muted)]">Loading FocusTrack...</div>;
  }

  if (!granted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 text-[var(--foreground)]">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--panel)] p-8 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--muted)]">FocusTrack</p>
          <h1 className="mt-4 font-mono text-3xl text-[var(--foreground)]">Enter access key</h1>
          <p className="mt-3 text-sm text-[var(--muted)]">This app uses a simple local device gate instead of a full login flow.</p>
          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              type="password"
              placeholder="Access key"
              className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--background)] px-4 text-base text-[var(--foreground)] outline-none transition hover:border-[var(--border-strong)] focus:border-[var(--foreground)]"
            />
            {error ? <p className="text-sm text-[var(--muted)]">{error}</p> : null}
            <button
              type="submit"
              className="h-12 w-full rounded-2xl border border-[var(--foreground)] bg-[var(--foreground)] text-sm font-medium text-[var(--background)] transition hover:opacity-85"
            >
              Unlock
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed right-4 top-4 z-50">
        <button
          type="button"
          onClick={toggleTheme}
          className="min-w-32 rounded-full border border-[var(--border-strong)] bg-[var(--panel)] px-5 py-3 text-sm font-medium text-[var(--foreground)] shadow-sm transition hover:bg-[var(--panel-2)]"
        >
          {theme === "dark" ? "Light Mode" : "Dark Mode"}
        </button>
      </div>
      {children}
    </>
  );
}
