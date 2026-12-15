import Link from "next/link";

export function Breadcrumbs({ crumbs }: { crumbs: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-slate-muted">
      <ol className="flex flex-wrap items-center gap-2">
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className="text-navy">{c.name}</span>
            ) : (
              <Link href={c.path} className="hover:text-steel">{c.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
