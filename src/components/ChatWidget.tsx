"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { Bot, Mail, MapPin, Phone, PhoneCall, Send, X } from "lucide-react";
import { openQuoteMenu } from "@/store";
import { SALES_EMAIL, salesEmailLink } from "@/lib/mail";
import { SITE, formattedAddress, formattedPhone } from "@/lib/site";

type Cat = { slug: string; name: string; short: string };
type Action = { label: string; href?: string; quote?: { product?: string; mpn?: string } };
type Msg = { id: string; from: "bot" | "me"; text: string; actions?: Action[] };

const CHIPS = ["How do I request a quote?", "What should I include?", "Do you list prices?", "Contact sales"];
const PN = /\b(?=[A-Z0-9-]*\d)(?=[A-Z0-9-]*[A-Z0-9])[A-Z0-9][A-Z0-9-]{4,}\b/i;
let nextMessageId = 1;

function reply(input: string, cats: Cat[]): Omit<Msg, "id"> {
  const t = input.toLowerCase().trim();
  const has = (...w: string[]) => w.some((x) => t.includes(x));

  if (has("hi", "hello", "hey") && t.length < 15)
    return { from: "bot", text: "Hello. I can explain how quotes work, point you to a category, or open the quote email options. What do you need?" };

  if (has("price", "cost", "buy", "checkout", "cart", "order"))
    return { from: "bot", text: "There is no online checkout or listed pricing. Price, lead time and condition depend on the part and paperwork, so each is confirmed in a written quotation.", actions: [{ label: "Request a Quote", quote: {} }] };

  if (has("include", "need to send", "information", "details", "rfq"))
    return { from: "bot", text: "Send the part number or MPN, quantity, required condition (new, overhauled, serviceable or as removed), release documents you need, aircraft or engine type, and delivery country with a need-by date.", actions: [{ label: "Request a Quote", quote: {} }, { label: "RFQ guide", href: "/blogs/how-to-write-an-rfq-for-aircraft-and-turbine-spare-parts" }] };

  if (has("quote", "quotation"))
    return { from: "bot", text: "Use the Request a Quote button to email sales (Gmail, Outlook, Yahoo or your default mail app), or fill in the quote form. We reply with availability, condition and terms.", actions: [{ label: "Request a Quote", quote: {} }, { label: "Open quote form", href: "/request-a-quote" }] };

  if (has("certif", "document", "traceab", "8130", "easa", "conformance", "quality"))
    return { from: "bot", text: "Documentation is confirmed per part in the quotation. State the release paperwork you need in your request.", actions: [{ label: "Quality and Compliance", href: "/quality-compliance" }] };

  if (has("contact", "email", "phone", "call", "talk", "human", "sales", "aog", "urgent"))
    return { from: "bot", text: `For urgent or AOG needs, email ${SALES_EMAIL} or call ${formattedPhone()} and mark the subject AOG. You can also use the contact form.`, actions: [{ label: "Email sales", quote: {} }, { label: "Contact page", href: "/contact-us" }] };

  if (has("upload", "attach", "file", "drawing"))
    return { from: "bot", text: `The forms do not take file uploads. Email drawings or part lists to ${SALES_EMAIL}.`, actions: [{ label: "Email sales", quote: {} }] };

  const pn = input.match(PN)?.[0];
  if (pn && /\d/.test(pn))
    return { from: "bot", text: `I cannot confirm stock or fitment for ${pn.toUpperCase()} here. Send it to sales with the quantity and condition and you will get a written answer.`, actions: [{ label: `Quote ${pn.toUpperCase()}`, quote: { mpn: pn.toUpperCase() } }] };

  const words = t.split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  const matches = cats
    .map((c) => ({ c, score: words.filter((w) => `${c.name} ${c.short}`.toLowerCase().includes(w)).length }))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  if (matches.length)
    return { from: "bot", text: "These categories look relevant. Part numbers are listed there, and availability is confirmed by quote.", actions: matches.map((m) => ({ label: m.c.name, href: `/categories/${m.c.slug}` })) };

  return { from: "bot", text: "I am an automated helper and may have missed that. For anything specific, send your part number and quantity to the sales team.", actions: [{ label: "Request a Quote", quote: {} }, { label: "Contact us", href: "/contact-us" }] };
}

export function ChatWidget({ categories }: { categories: Cat[] }) {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: "message-0", from: "bot", text: "Hi, I am the EquipmentLane assistant (automated). Ask about quotes, categories or documentation." },
  ]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, open]);
  useEffect(() => {
    if (!open && !contactOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setContactOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, contactOpen]);

  function send(v: string) {
    if (!v.trim()) return;
    setMsgs((m) => [
      ...m,
      { id: `message-${nextMessageId++}`, from: "me", text: v },
      { id: `message-${nextMessageId++}`, ...reply(v, categories) },
    ]);
    setText("");
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 print:hidden">
      {contactOpen && (
        <section
          id="chat-contact-panel"
          aria-label="Quick contact details"
          className="w-[calc(100vw-2rem)] max-w-[340px] overflow-hidden rounded-2xl border border-slate-line bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber text-navy-900">
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold">Contact Sales</p>
                <p className="text-xs text-white/70">Direct aviation parts desk</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              aria-label="Close contact popup"
              className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-amber"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="space-y-3 p-4 text-sm">
            <a
              href={salesEmailLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 rounded-xl border border-slate-line bg-mist/60 p-3 transition-colors hover:border-steel/40 hover:bg-mist"
            >
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">Email</p>
                <p className="truncate font-semibold text-navy">{SITE.contact.email}</p>
              </div>
            </a>

            <a
              href={`tel:${SITE.contact.phone.replace(/[^+\d]/g, "")}`}
              className="flex items-start gap-3 rounded-xl border border-slate-line bg-mist/60 p-3 transition-colors hover:border-steel/40 hover:bg-mist"
            >
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">Phone</p>
                <p className="font-semibold text-navy">{formattedPhone()}</p>
              </div>
            </a>

            <div className="flex items-start gap-3 rounded-xl border border-slate-line bg-mist/60 p-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-muted">Address</p>
                <p className="text-xs leading-relaxed text-navy">{formattedAddress()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setContactOpen(false);
                  dispatch(openQuoteMenu({}));
                }}
                className="btn-primary !min-h-0 !rounded-xl !py-2 !text-xs"
              >
                Request Quote
              </button>
              <Link
                href="/contact-us"
                onClick={() => setContactOpen(false)}
                className="btn-secondary !min-h-0 !rounded-xl !py-2 !text-xs"
              >
                Contact Form
              </Link>
            </div>
          </div>
        </section>
      )}

      {open && (
        <section id="chat-panel" aria-label="Chat assistant" className="flex h-[min(420px,calc(100vh-6rem))] w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-slate-line bg-white shadow-2xl">
          <header className="flex items-center justify-between bg-navy px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber text-navy-900">
                <Bot className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="font-display text-sm font-semibold">EquipmentLane Assistant</p>
                <p className="text-xs text-white/70">Automated. Sales replies by email.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg p-1 text-white/80 hover:bg-white/10 hover:text-amber"
            >
              <X className="h-4 w-4" />
            </button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm" aria-live="polite">
            {msgs.map((m) => (
              <div key={m.id} className={m.from === "me" ? "flex justify-end" : ""}>
                <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${m.from === "me" ? "bg-navy text-white" : "bg-mist text-slate-ink"}`}>
                  <p>{m.text}</p>
                  {m.actions && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.actions.map((a, actionIndex) => {
                        const actionKey = `${a.href ?? "quote"}:${a.label}:${actionIndex}`;
                        return a.href ? (
                          <Link key={actionKey} href={a.href} onClick={() => setOpen(false)} className="rounded-lg border border-steel px-2.5 py-1 text-xs font-semibold text-steel hover:bg-steel hover:text-white">{a.label}</Link>
                        ) : (
                          <button key={actionKey} type="button" onClick={() => { dispatch(openQuoteMenu(a.quote)); }} className="rounded-lg bg-amber px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-amber-600 hover:text-white">{a.label}</button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {msgs.length === 1 && (
              <div className="flex flex-wrap gap-1.5">
                {CHIPS.map((c) => (
                  <button key={c} type="button" onClick={() => send(c)} className="rounded-full border border-slate-line px-3 py-1 text-xs text-navy hover:bg-mist">{c}</button>
                ))}
              </div>
            )}
            <div ref={end} />
          </div>
          <form onSubmit={(e) => { e.preventDefault(); send(text); }} className="flex gap-2 border-t border-slate-line p-2">
            <label htmlFor="chat-input" className="sr-only">Your message</label>
            <input id="chat-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Type a question or part number" className="field" autoComplete="off" />
            <button type="submit" aria-label="Send message" className="btn-primary !px-3.5 !py-2">
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </section>
      )}

      <div className="flex flex-col items-end gap-2.5">
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            setContactOpen(false);
          }}
          aria-expanded={open}
          aria-controls="chat-panel"
          aria-label={open ? "Close chat" : "Open chat assistant"}
          className="flex h-12 items-center gap-2 rounded-full bg-navy px-5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-navy-700"
        >
          <Bot className="h-5 w-5 text-amber" aria-hidden="true" />
          <span>Chat</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setContactOpen((v) => !v);
            setOpen(false);
          }}
          aria-expanded={contactOpen}
          aria-controls="chat-contact-panel"
          aria-label={contactOpen ? "Close contact popup" : "Open contact popup"}
          className="flex h-12 items-center gap-2 rounded-full border border-slate-line bg-white px-4 text-sm font-semibold text-navy shadow-lg transition-transform hover:scale-[1.02] hover:border-amber hover:bg-mist"
        >
          <PhoneCall className="h-4 w-4 text-amber-600" aria-hidden="true" />
          <span>Contact</span>
        </button>
      </div>
    </div>
  );
}
