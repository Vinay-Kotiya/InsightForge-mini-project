import {
  AlertCircle,
  CheckCircle2,
  History,
  MessageSquareQuote,
  Quote,
  Target,
} from "lucide-react";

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
    <article
      id={`theme-${theme.position}`}
      className="print-avoid-break scroll-mt-24"
    >
      <Card className="relative overflow-hidden border-border/70 shadow-sm">
        <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary via-blue-400 to-cyan-400" />

        <CardHeader className="space-y-5 border-b bg-muted/10 p-5 pl-7 sm:p-7 sm:pl-9">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-semibold text-primary-foreground shadow-sm">
                {theme.position}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="rounded-full">
                    {formatPatternType(theme.patternType)}
                  </Badge>

                  <Badge
                    variant="outline"
                    className="gap-1.5 rounded-full bg-background"
                  >
                    <MessageSquareQuote className="size-3.5" />
                    {theme.supportingFeedbackCount}{" "}
                    {theme.supportingFeedbackCount === 1
                      ? "citation"
                      : "citations"}
                  </Badge>
                </div>

                <CardTitle className="mt-4 text-xl leading-7 tracking-tight sm:text-2xl">
                  {theme.name}
                </CardTitle>

                <p className="mt-3 max-w-4xl text-sm leading-7 text-muted-foreground">
                  {theme.summary}
                </p>
              </div>
            </div>

            <Badge
              variant="outline"
              className="w-fit shrink-0 gap-1.5 rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
            >
              <CheckCircle2 className="size-3.5" />
              Approved finding
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-7 p-5 pl-7 sm:p-7 sm:pl-9">
          <div className="grid gap-5 xl:grid-cols-2">
            <FindingSection
              icon={AlertCircle}
              eyebrow="Observed problem"
              title="Recurring user difficulty"
              content={theme.recurringProblem}
              className="border-amber-200/80 bg-amber-50/50 dark:border-amber-900/80 dark:bg-amber-950/20"
              iconClassName="bg-amber-500/10 text-amber-600 dark:text-amber-400"
            />

            <FindingSection
              icon={Target}
              eyebrow="Problem statement"
              title="Proposed problem framing"
              content={theme.proposedProblemStatement}
              className="border-blue-200/80 bg-blue-50/50 dark:border-blue-900/80 dark:bg-blue-950/20"
              iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400"
            />
          </div>

          {historicalSummary && (
            <section className="rounded-2xl border border-violet-200/70 bg-violet-50/40 p-5 dark:border-violet-900/70 dark:bg-violet-950/20">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  <History className="size-4" />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-violet-700 dark:text-violet-300">
                    Historical comparison
                  </p>

                  <h3 className="mt-1 font-semibold">
                    Relationship to previous product notes
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-muted-foreground">
                    {historicalSummary}
                  </p>
                </div>
              </div>
            </section>
          )}

          <Separator />

          <section
            aria-labelledby={`theme-${theme.position}-evidence-heading`}
            className="space-y-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Quote className="size-4" />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                    Supporting evidence
                  </p>

                  <h3
                    id={`theme-${theme.position}-evidence-heading`}
                    className="mt-1 font-semibold"
                  >
                    Captured feedback citations
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Immutable feedback snapshots preserved when this report was
                    finalized.
                  </p>
                </div>
              </div>

              <Badge
                variant="outline"
                className="w-fit rounded-full bg-background"
              >
                {theme.feedbackCitations.length} evidence{" "}
                {theme.feedbackCitations.length === 1 ? "record" : "records"}
              </Badge>
            </div>

            {theme.feedbackCitations.length > 0 ? (
              <div className="grid gap-3">
                {theme.feedbackCitations.map((citation) => (
                  <ReportCitationCard key={citation.id} citation={citation} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed bg-muted/10 p-6 text-center">
                <MessageSquareQuote className="mx-auto size-5 text-muted-foreground" />

                <p className="mt-3 text-sm font-medium">
                  No citation snapshots available
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  This finding does not contain captured supporting evidence.
                </p>
              </div>
            )}
          </section>
        </CardContent>
      </Card>
    </article>
  );
}

type FindingSectionProps = {
  icon: React.ComponentType<{
    className?: string;
  }>;
  eyebrow: string;
  title: string;
  content: string;
  className: string;
  iconClassName: string;
};

function FindingSection({
  icon: Icon,
  eyebrow,
  title,
  content,
  className,
  iconClassName,
}: FindingSectionProps) {
  return (
    <section className={`rounded-2xl border p-5 ${className}`}>
      <div className="flex items-start gap-3">
        <div
          className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
        >
          <Icon className="size-4" />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {eyebrow}
          </p>

          <h3 className="mt-1 font-semibold">{title}</h3>
        </div>
      </div>

      <p className="mt-4 text-sm leading-7">{content}</p>
    </section>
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

  if (typeof summary !== "string" || summary.trim().length === 0) {
    return null;
  }

  return summary;
}
