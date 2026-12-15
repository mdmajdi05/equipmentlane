"use client";

import { useId, useState } from "react";
import type { FAQ } from "@/lib/seo";

export function FaqAccordion({ faqs }: { faqs: FAQ[] }) {
  const base = useId();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-line border-y border-slate-line">
      {faqs.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q}>
            <h3>
              <button
                type="button"
                id={`${base}-btn-${i}`}
                aria-expanded={isOpen}
                aria-controls={`${base}-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-4 text-left font-medium text-navy hover:text-steel"
              >
                <span>{f.q}</span>
                <span aria-hidden className="text-xl leading-none text-amber">{isOpen ? "−" : "+"}</span>
              </button>
            </h3>
            <div
              id={`${base}-panel-${i}`}
              role="region"
              aria-labelledby={`${base}-btn-${i}`}
              hidden={!isOpen}
              className="pb-5 pr-10 text-slate-muted"
            >
              {f.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
