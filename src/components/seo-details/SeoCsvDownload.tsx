"use client";

import { zipSync, strToU8 } from "fflate";

type SeoCsvFile = { name: string; content: string };

export default function SeoCsvDownload({ files, generatedAt }: { files: SeoCsvFile[]; generatedAt: string }) {
    const download = () => {
        const archiveFiles = Object.fromEntries(files.map(({ name, content }) => [name, strToU8(content)]));
        const archive = zipSync(archiveFiles, { level: 6 });
        const blob = new Blob([archive], { type: "application/zip" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `equipmentlane-seo-audit-${generatedAt.slice(0, 10)}.zip`;
        document.body.append(anchor);
        anchor.click();
        anchor.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    };

    return (
        <button
            type="button"
            onClick={download}
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/40 bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
            Download SEO CSV pack
        </button>
    );
}
