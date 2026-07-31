import Link from "next/link";
import {
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  FileCheck2,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDashboardDate } from "@/lib/dashboard/dashboard-utils";
import type { ReportsPageData } from "@/services/reports-list.service";

type ReportListItem = ReportsPageData["reports"][number];

type ReportListCardProps = {
  report: ReportListItem;
};

export function ReportListCard({ report }: ReportListCardProps) {
  const remainingThemeCount = Math.max(
    report._count.themes - report.themes.length,
    0,
  );

  return (
    <Card className="group relative flex h-full overflow-hidden border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg">
      <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-primary via-blue-400 to-cyan-400 transition-transform duration-300 group-hover:scale-x-100" />

      <div className="absolute right-0 top-0 size-32 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-2xl transition-colors duration-300 group-hover:bg-primary/10" />

      <div className="relative flex w-full flex-col">
        <CardHeader className="space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-sm transition-transform duration-300 group-hover:scale-105">
              <FileCheck2 className="size-5" />
            </div>

            <ReportStatusBadge status={report.status} />
          </div>

          <div>
            <CardTitle className="line-clamp-2 text-xl leading-7 tracking-tight">
              {report.title}
            </CardTitle>

            <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />

              <span className="truncate">{report.dataset.name}</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="flex flex-1 flex-col">
          <div className="grid grid-cols-2 gap-3">
            <ReportCardMetric
              label="Feedback"
              value={report.totalFeedbackCount}
              icon={MessageSquareText}
            />

            <ReportCardMetric
              label="Findings"
              value={report.approvedThemeCount}
              icon={Sparkles}
            />
          </div>

          {report.themes.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Included findings
                </p>

                <span className="text-xs text-muted-foreground">
                  {report._count.themes} total
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {report.themes.map((theme) => (
                  <div
                    key={theme.id}
                    className="flex items-start gap-3 rounded-xl border bg-muted/10 p-3 transition-colors duration-200 group-hover:bg-muted/20"
                  >
                    <div className="flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-[10px] font-semibold text-primary">
                      {theme.position}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-medium">
                        {theme.name}
                      </p>

                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {formatPatternType(theme.patternType)}
                      </p>
                    </div>

                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                  </div>
                ))}

                {remainingThemeCount > 0 && (
                  <p className="px-1 text-xs text-muted-foreground">
                    +{remainingThemeCount} more{" "}
                    {remainingThemeCount === 1 ? "finding" : "findings"}
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="mt-auto flex items-center justify-between gap-4 border-t pt-5">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarDays className="size-3.5" />
              {formatDashboardDate(report.createdAt)}
            </div>

            <Button
              size="sm"
              variant="outline"
              className="group/button bg-background"
            >
              <Link href={`/reports/${report.id}`} className="flex gap-1">
                Open report
                <ArrowUpRight className="size-4 transition-transform duration-200 group-hover/button:-translate-y-0.5 group-hover/button:translate-x-0.5" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </div>
    </Card>
  );
}

type ReportCardMetricProps = {
  label: string;
  value: number;
  icon: React.ComponentType<{
    className?: string;
  }>;
};

function ReportCardMetric({ label, value, icon: Icon }: ReportCardMetricProps) {
  return (
    <div className="rounded-2xl border bg-muted/15 p-3.5">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="size-3.5 text-primary" />
        {label}
      </div>

      <p className="mt-2 text-xl font-semibold tracking-tight">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function ReportStatusBadge({ status }: { status: string }) {
  const isFinal = status === "FINAL";

  return (
    <Badge
      variant="outline"
      className={
        isFinal
          ? "gap-1.5 rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
          : "rounded-full"
      }
    >
      {isFinal && <CheckCircle2 className="size-3.5" />}

      {formatReportStatus(status)}
    </Badge>
  );
}

function formatReportStatus(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatPatternType(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
