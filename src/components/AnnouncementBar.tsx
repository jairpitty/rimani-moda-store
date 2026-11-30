"use client";

import { useEffect, useState } from "react";

// Rotating announcement messages for the top bar. A message with `until` set
// drops out of rotation on its own once that date passes — no code change
// needed when a promo ends, just update/remove the date here.
//
// Dates are "YYYY-MM-DD" and are treated as the last day the message still
// shows (it disappears starting the day after).
const MESSAGES: { text: string; until?: string }[] = [
  { text: "Cyber Monday — 30% Off Everything", until: "2026-12-01" },
  { text: "Made to order — every piece ships in 3–7 business days" },
  { text: "Designed with pride, made in the USA" },
];

function activeMessages(): string[] {
  const now = new Date();
  return MESSAGES.filter((m) => {
    if (!m.until) return true;
    const cutoff = new Date(m.until + "T23:59:59");
    return now <= cutoff;
  }).map((m) => m.text);
}

export function AnnouncementBar() {
  const [messages, setMessages] = useState<string[]>(() => activeMessages());
  const [index, setIndex] = useState(0);

  // Re-check which messages are still active periodically, in case a tab
  // stays open across the cutoff date (e.g. left open overnight).
  useEffect(() => {
    const id = setInterval(() => setMessages(activeMessages()), 60 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setIndex((i) => (i >= messages.length ? 0 : i));
    if (messages.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % messages.length);
    }, 4500);
    return () => clearInterval(id);
  }, [messages.length]);

  if (messages.length === 0) return null;

  return (
    <div className="relative h-9 overflow-hidden bg-foreground text-background">
      {messages.map((text, i) => (
        <p
          key={text}
          aria-hidden={i !== index}
          className={`absolute inset-0 flex items-center justify-center px-4 text-center text-[11px] font-medium tracking-wide transition-all duration-500 ease-out motion-reduce:transition-none sm:text-xs ${
            i === index ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
          }`}
        >
          {text}
        </p>
      ))}
    </div>
  );
}
