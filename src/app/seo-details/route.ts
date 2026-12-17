// Internal SEO report. Formats: /seo-details (HTML), /seo-details?format=json, /seo-details?format=csv

import { SITE } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Keyword = {
    term: string;
    intent: "informational" | "commercial" | "transactional" | "navigational";
    priority: "high" | "medium" | "low";
    targetPath?: string;
};

type Site = { name: string; url: string; competitors: string[]; keywords: Keyword[] };

// Keep this aligned with EquipmentLane's published pages and positioning.
const SITES: Site[] = [
    {
        name: SITE.name,
        url: SITE.url,
        // No competitors are configured until they have been verified.
        competitors: [],
        keywords: [
            { term: "aircraft and turbine spare parts", intent: "commercial", priority: "high", targetPath: "/" },
            { term: "aircraft spare parts supplier", intent: "commercial", priority: "high", targetPath: "/" },
            { term: "aircraft parts quote", intent: "transactional", priority: "high", targetPath: "/request-a-quote" },
            { term: "aircraft and turbine parts catalogue", intent: "commercial", priority: "high", targetPath: "/categories" },
            { term: "aviation parts sourcing", intent: "commercial", priority: "medium", targetPath: "/about-us" },
            { term: "aviation parts documentation", intent: "informational", priority: "medium", targetPath: "/quality-compliance" },
        ],
    },
];

const NOINDEX = {
    "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet",
    "Cache-Control": "private, no-store",
};

// Basic auth. Set SEO_USER and SEO_PASSWORD in your environment.
function isAuthorized(req: Request): boolean {
    const { SEO_USER, SEO_PASSWORD } = process.env;
    if (!SEO_USER || !SEO_PASSWORD) return false; // locked until configured
    const expected = "Basic " + Buffer.from(`${SEO_USER}:${SEO_PASSWORD}`).toString("base64");
    return req.headers.get("authorization") === expected;
}

async function get(url: string) {
    const started = Date.now();
    try {
        const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(10_000) });
        const body = await res.text();
        return { ok: res.ok, status: res.status, body, ms: Date.now() - started, headers: res.headers, finalUrl: res.url };
    } catch {
        return { ok: false, status: 0, body: "", ms: Date.now() - started, headers: new Headers(), finalUrl: url };
    }
}

const strip = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

function attrs(tag: string): Record<string, string> {
    const out: Record<string, string> = {};
    for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
        out[m[1].toLowerCase()] = m[2] ?? m[3] ?? "";
    }
    return out;
}

function count(text: string, term: string): number {
    const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return text.match(new RegExp(`(?<![\\p{L}\\p{N}])${safe}(?![\\p{L}\\p{N}])`, "giu"))?.length ?? 0;
}

async function analyzePage(site: Site, path: string) {
    const url = new URL(path, site.url).toString();
    const page = await get(url);
    const html = page.body.replace(/<!--[\s\S]*?-->/g, "");
    const markup = html.replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/gi, " ");

    const metas = (markup.match(/<meta\b[^>]*>/gi) ?? []).map(attrs);
    const links = (markup.match(/<link\b[^>]*>/gi) ?? []).map(attrs);
    const meta = (key: string) =>
        metas.find((m) => (m.name ?? m.property)?.toLowerCase() === key)?.content ?? "";
    const headings = (level: number) =>
        [...markup.matchAll(new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)</h${level}>`, "gi"))].map((m) => strip(m[1]));

    const title = strip(markup.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
    const description = meta("description");
    const h1 = headings(1);
    const text = strip(markup.match(/<body\b[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? markup);
    const images = markup.match(/<img\b[^>]*>/gi) ?? [];
    const hrefs = (markup.match(/<a\b[^>]*>/gi) ?? []).map((a) => attrs(a).href).filter(Boolean);

    const host = new URL(url).host;
    let internal = 0;
    let external = 0;
    for (const href of hrefs) {
        try {
            const u = new URL(href, url);
            if (!u.protocol.startsWith("http")) continue;
            if (u.host === host) internal++;
            else external++;
        } catch { }
    }

    const info = {
        url,
        finalUrl: page.finalUrl,
        status: page.status,
        responseMs: page.ms,
        htmlKB: Math.round(Buffer.byteLength(page.body) / 1024),
        title,
        titleLength: title.length,
        description,
        descriptionLength: description.length,
        metaKeywords: meta("keywords"),
        robotsMeta: meta("robots"),
        xRobotsTag: page.headers.get("x-robots-tag") ?? "",
        canonical: links.find((l) => l.rel === "canonical")?.href ?? "",
        language: attrs(markup.match(/<html\b[^>]*>/i)?.[0] ?? "").lang ?? "",
        viewport: meta("viewport"),
        ogTitle: meta("og:title"),
        ogDescription: meta("og:description"),
        ogImage: meta("og:image"),
        twitterCard: meta("twitter:card"),
        h1,
        h2: headings(2),
        wordCount: text ? text.split(" ").length : 0,
        images: images.length,
        imagesMissingAlt: images.filter((i) => !/\balt\s*=/i.test(i)).length,
        internalLinks: internal,
        externalLinks: external,
        structuredDataBlocks: (html.match(/application\/ld\+json/gi) ?? []).length,
    };

    const issues: string[] = [];
    if (!page.ok) issues.push(`Page not reachable (status ${page.status})`);
    else {
        if (!title || title.length > 60) issues.push("Title missing or over 60 characters");
        if (!description || description.length > 160) issues.push("Description missing or over 160 characters");
        if (h1.length !== 1) issues.push(`Expected 1 H1, found ${h1.length}`);
        if (!info.canonical) issues.push("No canonical link");
        if (!info.viewport) issues.push("No viewport meta");
        if (/noindex/i.test(info.robotsMeta + info.xRobotsTag)) issues.push("Page is set to noindex");
        if (info.imagesMissingAlt) issues.push(`${info.imagesMissingAlt} images missing alt`);
    }

    const keywords = site.keywords
        .filter((k) => (k.targetPath ?? "/") === path)
        .map((k) => {
            const uses = count(text, k.term);
            return {
                ...k,
                inTitle: count(title, k.term) > 0,
                inDescription: count(description, k.term) > 0,
                inH1: count(h1.join(" "), k.term) > 0,
                inUrl: url.toLowerCase().includes(k.term.toLowerCase().replace(/\s+/g, "-")),
                uses,
                densityPct: info.wordCount
                    ? Number(((uses * k.term.split(/\s+/).length * 100) / info.wordCount).toFixed(2))
                    : 0,
            };
        });

    return { ...info, issues, keywords };
}

async function analyzeSite(site: Site) {
    const paths = [...new Set(["/", ...site.keywords.map((k) => k.targetPath ?? "/")])];
    const [robots, sitemap, pages] = await Promise.all([
        get(new URL("/robots.txt", site.url).toString()),
        get(new URL("/sitemap.xml", site.url).toString()),
        Promise.all(paths.map((p) => analyzePage(site, p))),
    ]);
    return {
        name: site.name,
        url: site.url,
        competitors: site.competitors,
        robotsTxt: robots.ok ? robots.body.slice(0, 2000) : "Not found",
        sitemap: sitemap.ok
            ? `Found (${(sitemap.body.match(/<loc>/g) ?? []).length} <loc> entries)`
            : "Not found at /sitemap.xml",
        pages,
    };
}

type Report = Awaited<ReturnType<typeof analyzeSite>>[];

const esc = (v: unknown) =>
    String(v).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const table = (head: string[], rows: unknown[][]) =>
    `<div class="scroll"><table><tr>${head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr>${rows
        .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`)
        .join("")}</table></div>`;

const yn = (b: boolean) => (b ? "Yes" : "No");

function toHtml(report: Report) {
    const body = report
        .map(
            (s) => `<h2>${esc(s.name)} (${esc(s.url)})</h2>
<p><b>Sitemap:</b> ${esc(s.sitemap)}<br><b>Competitors:</b> ${esc(s.competitors.join(", ") || "None listed")}</p>
<details><summary>robots.txt</summary><pre>${esc(s.robotsTxt)}</pre></details>
${s.pages
                    .map(({ url, issues, keywords, h1, h2, ...rest }) => `<h3>${esc(url)}</h3>
<p><b>Issues:</b> ${esc(issues.join("; ") || "None found by these checks")}</p>
${table(
                        ["Keyword", "Intent", "Priority", "Title", "Description", "H1", "URL", "Uses", "Density %"],
                        keywords.map((k) => [k.term, k.intent, k.priority, yn(k.inTitle), yn(k.inDescription), yn(k.inH1), yn(k.inUrl), k.uses, k.densityPct]),
                    )}
<details><summary>Full page details</summary>${table(
                        ["Field", "Value"],
                        [...Object.entries(rest), ["h1", h1.join(" | ")], ["h2", h2.join(" | ")]],
                    )}</details>`)
                    .join("")}`,
        )
        .join("");

    return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive, nosnippet">
<title>SEO Report (internal)</title>
<style>
body{font:14px system-ui,sans-serif;margin:24px;color-scheme:light dark}
.scroll{overflow-x:auto}table{border-collapse:collapse;margin:8px 0}
td,th{border:1px solid #8886;padding:6px 8px;text-align:left;vertical-align:top}
pre{white-space:pre-wrap}
</style></head><body>
<h1>SEO Report</h1>
<p>Generated ${new Date().toISOString()} · <a href="?format=csv">Keywords CSV</a> · <a href="?format=json">JSON</a></p>
${body}</body></html>`;
}

function toCsv(report: Report) {
    // Leading apostrophe stops spreadsheets from running a cell as a formula
    const cell = (v: unknown) =>
        `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const rows: unknown[][] = [
        ["site", "page", "keyword", "intent", "priority", "inTitle", "inDescription", "inH1", "inUrl", "uses", "densityPct"],
    ];
    for (const s of report)
        for (const p of s.pages)
            for (const k of p.keywords)
                rows.push([s.name, p.url, k.term, k.intent, k.priority, k.inTitle, k.inDescription, k.inH1, k.inUrl, k.uses, k.densityPct]);
    return rows.map((r) => r.map(cell).join(",")).join("\n");
}

export async function GET(req: Request) {
    if (!isAuthorized(req)) {
        return new Response("Authentication required", {
            status: 401,
            headers: { ...NOINDEX, "WWW-Authenticate": 'Basic realm="SEO"' },
        });
    }

    const report = await Promise.all(SITES.map(analyzeSite));
    const format = new URL(req.url).searchParams.get("format");

    if (format === "json") return Response.json(report, { headers: NOINDEX });
    if (format === "csv") {
        return new Response(toCsv(report), {
            headers: {
                ...NOINDEX,
                "Content-Type": "text/csv; charset=utf-8",
                "Content-Disposition": 'attachment; filename="seo-keywords.csv"',
            },
        });
    }
    return new Response(toHtml(report), {
        headers: { ...NOINDEX, "Content-Type": "text/html; charset=utf-8" },
    });
}