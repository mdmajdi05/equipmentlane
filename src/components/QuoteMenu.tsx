"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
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
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); prev?.focus?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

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
  const btn = "rounded-lg border border-slate-line px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:bg-navy hover:text-white";

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-navy-900/50 p-3 sm:items-center" onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="qm-title" className="w-full max-w-[360px] rounded-2xl border border-slate-line bg-white p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="qm-title" className="text-base md:!text-base">Request a Quote</h2>
            <p className="mt-1 text-xs text-slate-muted">Email our sales team. {product || mpn ? "Your part details are pre-filled." : "Include the part number and quantity."}</p>
          </div>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="-mr-1 -mt-1 px-2 py-1 text-xl leading-none text-slate-muted hover:text-navy">×</button>
        </div>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-line bg-mist px-3 py-2">
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-navy" title={SALES_EMAIL}>{SALES_EMAIL}</span>
          <button type="button" onClick={copy} className={btn}>{copied ? "Copied" : "Copy"}</button>
        </div>
        <span role="status" className="sr-only">{copied ? "Email address copied" : ""}</span>

        <ul className="mt-3 divide-y divide-slate-line border-y border-slate-line">
          {PROVIDERS.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 py-2">
              <span className="text-sm text-slate-ink">{p.name}</span>
              <span className="flex gap-1.5">
                <a href={links[p.web]} target="_blank" rel="noopener noreferrer" className={btn}>Web</a>
                <button type="button" onClick={() => openApp(links[p.app])} className={btn}>App</button>
              </span>
            </li>
          ))}
          <li className="flex items-center justify-between gap-2 py-2">
            <span className="text-sm text-slate-ink">Default mail app</span>
            <a href={links.default} className={btn}>Open</a>
          </li>
        </ul>
        {note && <p role="status" className="mt-2 text-xs text-red-700">{note}</p>}

        <p className="mt-3 text-xs text-slate-muted">
          Prefer a form?{" "}
          <Link href={formHref} onClick={close} className="font-semibold text-steel hover:text-amber-600">Open the quote form</Link>
        </p>
      </div>
    </div>
  );
}
