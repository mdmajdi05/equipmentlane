"use client";

import { useDispatch } from "react-redux";
import { openQuoteMenu, setMobileNav } from "@/store";

type Props = { className?: string; children?: React.ReactNode; product?: string; mpn?: string };

/** Opens the small "Request a Quote" popup (copy email, Gmail, Outlook, Yahoo, default mail app). */
export function QuoteButton({ className = "btn-primary", children = "Request a Quote", product, mpn }: Props) {
  const dispatch = useDispatch();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      className={className}
      onClick={() => {
        dispatch(setMobileNav(false));
        dispatch(openQuoteMenu({ product, mpn }));
      }}
    >
      {children}
    </button>
  );
}
