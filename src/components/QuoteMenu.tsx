"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check, Copy, Mail, X } from "lucide-react";
import { closeQuoteMenu, type RootState } from "@/store";
import { SALES_EMAIL, detectPlatform, mailLinks, quoteDraft, type Platform } from "@/lib/mail";

const PROVIDERS = [
  { id: "gmail", name: "Gmail", web: "gmailWeb", app: "gmailApp" },
  { id: "outlook", name: "Outlook", web: "outlookWeb", app: "outlookApp" },
  { id: "yahoo", name: "Yahoo Mail", web: "yahooWeb", app: "yahooApp" },
] as const;

export function QuoteMenu() {
  const dispatch = useDispatch();
  const { open, product, mpn } = useSelector((s: RootState) => s.ui.quoteMenu);
  const [copied, setCopied] = useState(false);
  const [note, setNote] = useState("");
  const [platform, setPlatform] = useState<Platform>("desktop");
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => { setCopied(false); setNote(""); dispatch(closeQuoteMenu()); };

  useEffect(() => {
    if (!open) return;
    setPlatform(detectPlatform());
    const prev = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setCopied(false); setNote(""); dispatch(closeQuoteMenu()); } };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prev?.focus?.();
    };
  }, [open, dispatch]);

  const links = useMemo(() => mailLinks(quoteDraft(product, mpn), platform), [product, mpn, platform]);
  if (!open) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(SALES_EMAIL);
    } catch {
      const el = document.createElement("textarea");
      el.value = SALES_EMAIL;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // Custom app schemes fail silently when the app is not installed: tell the user instead of guessing.
  function openApp(url: string) {
    setNote("");
    window.location.href = url;
    setTimeout(() => { if (!document.hidden) setNote("App did not open. Use the Web button or your default mail app."); }, 1500);
  }

  const formHref = `/request-a-quote${product || mpn ? `?${new URLSearchParams({ ...(product && { product }), ...(mpn && { mpn }) })}` : ""}`;
  const btn = "inline-flex items-center justify-center rounded-lg border border-slate-line bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-navy hover:bg-navy hover:text-white";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-navy-900/55 p-3 backdrop-blur-sm sm:items-center"
      onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qm-title"
        className="w-full max-w-[400px] overflow-hidden rounded-2xl border border-slate-line bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-line bg-mist/60 px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy text-amber">
              <Mail className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id="qm-title" className="text-base font-semibold text-navy">Request a Quote</h2>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-muted">
                {product || mpn ? "Your part details are pre-filled in the e-mail draft." : "Include the part number, quantity and condition you need."}
              </p>
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="-mr-1 -mt-1 rounded-lg p-1.5 text-slate-muted transition-colors hover:bg-white hover:text-navy">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-2 rounded-xl border border-slate-line bg-mist px-3 py-2">
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy" title={SALES_EMAIL}>{SALES_EMAIL}</span>
            <button type="button" onClick={copy} className={btn} aria-label="Copy sales email address">
              {copied ? <Check className="mr-1 h-3.5 w-3.5" /> : <Copy className="mr-1 h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <span role="status" className="sr-only">{copied ? "Email address copied" : ""}</span>

          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-slate-muted">Open a pre-filled draft</p>
          <ul className="mt-2 divide-y divide-slate-line overflow-hidden rounded-xl border border-slate-line">
            {PROVIDERS.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-2 bg-white px-3 py-2.5">
                <span className="text-sm font-medium text-slate-ink">{p.name}</span>
                <span className="flex gap-1.5">
                  <a href={links[p.web]} target="_blank" rel="noopener noreferrer" className={btn}>Web</a>
                  <button type="button" onClick={() => openApp(links[p.app])} className={btn}>App</button>
                </span>
              </li>
            ))}
            <li className="flex items-center justify-between gap-2 bg-white px-3 py-2.5">
              <span className="text-sm font-medium text-slate-ink">Default mail app</span>
              <a href={links.default} className={btn}>Open</a>
            </li>
          </ul>
          {note && <p role="status" className="mt-2 text-xs font-medium text-red-700">{note}</p>}

          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-amber-100/60 px-3 py-2.5 text-xs text-slate-ink">
            <span>Prefer a form?</span>
            <Link href={formHref} onClick={close} className="font-semibold text-navy underline decoration-amber decoration-2 underline-offset-4 hover:text-amber-600">
              Open the quote form
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
