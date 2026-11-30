"use client";

import { useState } from "react";

export function EmailSignupSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle"
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="border-t border-border bg-surface">
      <div className="container-page flex flex-col items-center py-16 text-center sm:py-20">
        <h2 className="text-2xl tracking-tight sm:text-3xl">Join the list</h2>
        <p className="mt-3 max-w-md text-sm text-muted">
          New drops, restocks and 30% off your first order — straight to your
          inbox.
        </p>
        {status === "done" ? (
          <p className="mt-6 text-sm font-medium">
            You&apos;re in. Use code <strong>CyberMonday30</strong> at
            checkout for 30% off.
          </p>
        ) : (
          <form
            onSubmit={onSubmit}
            className="mt-6 flex w-full max-w-sm items-center border border-foreground"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full bg-transparent px-4 py-3 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="shrink-0 bg-foreground px-5 py-3 text-sm font-medium text-background transition-opacity hover:opacity-85 disabled:opacity-60"
            >
              {status === "sending" ? "..." : "Sign up"}
            </button>
          </form>
        )}
        {status === "error" && (
          <p className="mt-3 text-xs text-muted">
            Something went wrong — try again in a moment.
          </p>
        )}
      </div>
    </section>
  );
}
