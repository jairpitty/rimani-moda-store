import { NextRequest, NextResponse } from "next/server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Minimal capture endpoint for the "Get 30% off" popup. For now this just
// logs the signup — visible in the Vercel project's runtime logs — so no
// new service or cost is involved. Wiring these into an actual growing
// list (Resend, a Google Sheet, etc.) is a small follow-up whenever it's
// wanted; this just makes sure no signup is silently dropped today.
export async function POST(req: NextRequest) {
  try {
    const { email } = (await req.json()) as { email?: string };

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    console.log(`[newsletter signup] ${email} — ${new Date().toISOString()}`);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Newsletter signup failed", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}
