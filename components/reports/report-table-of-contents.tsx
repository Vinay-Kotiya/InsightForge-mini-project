import Link from "next/link";

import type { ReportThemeDetails } from "@/lib/reports/types";

type ReportTableOfContentsProps = {
  themes: ReportThemeDetails[];
};

export function ReportTableOfContents({ themes }: ReportTableOfContentsProps) {
  return (
    <nav className="rounded-2xl border bg-card p-5">
      <p className="text-sm font-semibold">Findings</p>

      <ol className="mt-3 space-y-2">
        {themes.map((theme) => (
          <li key={theme.id}>
            <Link
              href={`#theme-${theme.position}`}
              className="flex gap-3 rounded-lg px-2 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <span className="font-medium">{theme.position}.</span>

              <span>{theme.name}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
