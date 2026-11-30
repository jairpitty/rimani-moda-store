"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "rimani-cyber-monday-popup-dismissed";

export function CyberMondayPopup() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;
    const timer = setTimeout(() => setOpen(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    setOpen(false);
    sessionStorage.setItem(SESSION_KEY, "1");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error();
      setStatus("done");
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      setStatus("error");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink-soft/60 p-4">
      <div className="relative w-full max-w-sm border border-border bg-background p-8 text-center shadow-xl">
        <button
          onClick={dismiss}
          aria-label="Close"
          className="absolute right-3 top-3 text-lg leading-none text-muted hover:text-foreground"
        >
          ×
        </button>

        {status === "done" ? (
          <>
            <p className="text-2xl font-semibold tracking-tight">
              YOU&apos;RE IN
            </p>
            <p className="mt-3 text-sm text-muted">
              Every price on the site is already 30% off — no code needed.
              We&apos;ll email you first when new drops land.
            </p>
            <button
              onClick={dismiss}
              className="mt-6 w-full border-2 border-foreground bg-foreground px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-transparent hover:text-foreground"
            >
              Keep shopping
            </button>
          </>
        ) : (
          <>
            <p className="text-xs font-medium uppercase tracking-wide text-accent">
              Cyber Monday
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight">
              EVERYTHING IS 30% OFF
            </p>
            <p className="mt-3 text-sm text-muted">
              No code needed — every price on the site already reflects it.
              Join the list for first access to new drops.
            </p>
            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="border border-border bg-background px-4 py-3 text-sm outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="w-full border-2 border-foreground bg-foreground px-6 py-3 text-sm font-semibold text-background transition-colors hover:bg-transparent hover:text-foreground disabled:opacity-60"
              >
                {status === "loading" ? "Sending…" : "Get 30% off"}
              </button>
            </form>
            {status === "error" && (
              <p className="mt-2 text-xs text-red-600">
                Something went wrong — try again.
              </p>
            )}
            <button
              onClick={dismiss}
              className="mt-4 text-xs text-muted underline-offset-2 hover:underline"
            >
              No thanks
            </button>
          </>
        )}
      </div>
    </div>
  );
}
