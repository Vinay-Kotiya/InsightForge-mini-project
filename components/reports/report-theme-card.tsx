import { History, MessageSquareQuote } from "lucide-react";

import { ReportCitationCard } from "@/components/reports/report-citation-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { ReportThemeDetails } from "@/lib/reports/types";

type ReportThemeCardProps = {
  theme: ReportThemeDetails;
};

export function ReportThemeCard({ theme }: ReportThemeCardProps) {
  const historicalSummary = getHistoricalSummary(theme.historicalComparison);

  return (
    <Card id={`theme-${theme.position}`} className="print-avoid-break">
      <CardHeader className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{theme.position}</Badge>

          <Badge variant="secondary">
            {formatPatternType(theme.patternType)}
          </Badge>

          <Badge variant="outline">
            <MessageSquareQuote className="size-3.5" />
            {theme.supportingFeedbackCount} citations
          </Badge>
        </div>

        <div>
          <CardTitle className="text-xl">{theme.name}</CardTitle>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {theme.summary}
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <Separator />

        <div className="grid gap-6 xl:grid-cols-2">
          <section>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Observed problem
            </p>

            <p className="mt-2 text-sm leading-6">{theme.recurringProblem}</p>
          </section>

          <section>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Problem statement
            </p>

            <p className="mt-2 text-sm leading-6">
              {theme.proposedProblemStatement}
            </p>
          </section>
        </div>

        {historicalSummary && (
          <section className="rounded-xl border bg-muted/30 p-4">
            <div className="flex items-center gap-2 font-medium">
              <History className="size-4" />
              Historical comparison
            </div>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {historicalSummary}
            </p>
          </section>
        )}

        <section className="space-y-3">
          <div>
            <h3 className="font-medium">Supporting evidence</h3>

            <p className="text-sm text-muted-foreground">
              Feedback snapshots captured when this report was created.
            </p>
          </div>

          <div className="grid gap-3">
            {theme.feedbackCitations.map((citation) => (
              <ReportCitationCard key={citation.id} citation={citation} />
            ))}
          </div>
        </section>
      </CardContent>
    </Card>
  );
}

function formatPatternType(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getHistoricalSummary(value: unknown) {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const summary = (value as Record<string, unknown>).summary;

  return typeof summary === "string" ? summary : null;
}
