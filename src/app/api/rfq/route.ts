import { NextResponse } from "next/server";
import { rfqSchema } from "@/lib/rfq-schema";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const form = await req.formData();

  // Honeypot: bots fill hidden fields.
  if (form.get("website")) return NextResponse.json({ ok: true });

  const raw = Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string"));
  const parsed = rfqSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: parsed.error.flatten().fieldErrors }, { status: 422 });
  }

  // Delivery: set RFQ_WEBHOOK_URL (e.g. a CRM, Zapier or your mail service endpoint).
  // Without it we fail loudly rather than pretend the quote request was received.
  const webhook = process.env.RFQ_WEBHOOK_URL;
  if (!webhook) {
    console.error("RFQ_WEBHOOK_URL is not configured; RFQ not delivered", parsed.data.email);
    return NextResponse.json({ ok: false, message: "Quote requests are temporarily unavailable. Please email sales@equipmentlane.com." }, { status: 503 });
  }

  const res = await fetch(webhook, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...parsed.data, receivedAt: new Date().toISOString() }),
  });
  if (!res.ok) return NextResponse.json({ ok: false, message: "We could not submit your request. Please try again or email us." }, { status: 502 });

  return NextResponse.json({ ok: true });
}
