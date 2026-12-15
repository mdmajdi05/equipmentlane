import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/rfq-schema";
import { SITE } from "@/lib/site";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  if ((body as Record<string, unknown>).website) return NextResponse.json({ ok: true }); // honeypot

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ ok: false, errors: parsed.error.flatten().fieldErrors }, { status: 422 });

  const webhook = process.env.RFQ_WEBHOOK_URL;
  if (!webhook) {
    console.error("RFQ_WEBHOOK_URL is not configured; contact message not delivered");
    return NextResponse.json({ ok: false, message: `Messages are temporarily unavailable. Please email ${SITE.contact.email}.` }, { status: 503 });
  }
  const res = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "contact", ...parsed.data, receivedAt: new Date().toISOString() }),
  });
  if (!res.ok) return NextResponse.json({ ok: false, message: "We could not send your message. Please try again or email us." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
