import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({ crumbs }: { crumbs: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-muted">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {crumbs.map((c, i) => (
          <li key={`${c.path}-${i}`} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <ChevronRight aria-hidden className="h-3.5 w-3.5 shrink-0 opacity-60" />}
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className="max-w-[16rem] truncate font-medium text-navy sm:max-w-[28rem]">
                {c.name}
              </span>
            ) : (
              <Link href={c.path} className="truncate hover:text-steel">
                {c.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
