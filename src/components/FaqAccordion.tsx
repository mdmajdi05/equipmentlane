"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import type { FAQ } from "@/lib/seo";

export function FaqAccordion({ faqs }: { faqs: FAQ[] }) {
  const base = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-line overflow-hidden rounded-2xl border border-slate-line bg-white shadow-sm">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className={isOpen ? "bg-mist/40" : ""}>
            <h3>
              <button
                type="button"
                id={`${base}-btn-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${base}-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-[0.98rem] font-semibold leading-snug text-navy transition-colors hover:text-steel sm:px-6"
              >
                <span>{f.q}</span>
                <span
                  aria-hidden
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-all ${
                    isOpen ? "rotate-45 border-amber bg-amber text-navy-900" : "border-slate-line bg-white text-amber-600"
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </button>
            </h3>
            <div
              id={`${base}-panel-${i}`}
              role="region"
              aria-labelledby={`${base}-btn-${i}`}
              hidden={!isOpen}
              className="px-5 pb-5 pr-12 text-sm leading-relaxed text-slate-muted sm:px-6 sm:pr-16"
            >
              {f.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
