import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  FileCheck2,
  MessageSquareText,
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
  const remainingThemeCount = report._count.themes - report.themes.length;

  return (
    <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
      <CardHeader className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <FileCheck2 className="size-5 text-primary" />
          </div>

          <Badge variant="outline">{formatReportStatus(report.status)}</Badge>
        </div>

        <div>
          <CardTitle className="line-clamp-2 text-xl leading-7">
            {report.title}
          </CardTitle>

          <p className="mt-2 text-sm text-muted-foreground">
            {report.dataset.name}
          </p>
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
            label="Themes"
            value={report.approvedThemeCount}
            icon={Sparkles}
          />
        </div>

        {report.themes.length > 0 && (
          <div className="mt-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Included findings
            </p>

            <div className="mt-3 space-y-2">
              {report.themes.map((theme) => (
                <div key={theme.id} className="flex items-start gap-2 text-sm">
                  <span className="mt-0.5 shrink-0 font-medium text-muted-foreground">
                    {theme.position}.
                  </span>

                  <span className="line-clamp-1">{theme.name}</span>
                </div>
              ))}

              {remainingThemeCount > 0 && (
                <p className="text-xs text-muted-foreground">
                  +{remainingThemeCount} more
                </p>
              )}
            </div>
          </div>
        )}

        <div className="mt-auto flex items-end justify-between gap-4 pt-6">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarDays className="size-3.5" />
            {formatDashboardDate(report.createdAt)}
          </div>

          <Button size="sm" variant="outline">
            <Link href={`/reports/${report.id}`} className="flex gap-1">
              Open report
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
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
    <div className="rounded-xl border bg-muted/20 p-3">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </div>

      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  );
}

function formatReportStatus(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
