import { NextResponse } from "next/server";

const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  if (recent.length >= 3) return NextResponse.json({ error: "Too many messages. Try again later." }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const { name, email, message, company } = await req.json().catch(() => ({} as Record<string, string>));
  if (company) return NextResponse.json({ ok: true }); // honeypot
  if (!name || !/^\S+@\S+\.\S+$/.test(email ?? "") || !message || message.length > 4000)
    return NextResponse.json({ error: "Check your name, email and message." }, { status: 400 });

  const key = process.env.RESEND_API_KEY, to = process.env.CONTACT_TO;
  if (!key || !to) return NextResponse.json({ error: "Contact form is not configured yet." }, { status: 503 });

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>", to, reply_to: email, subject: `Portfolio message from ${name}`, text: message }),
  });
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Could not send. Email directly instead." }, { status: 502 });
}
