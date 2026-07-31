import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  FileCheck2,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatDashboardDate } from "@/lib/dashboard/dashboard-utils";
import type { DashboardData } from "@/services/dashboard.service";

type RecentReportsProps = {
  reports: DashboardData["recentReports"];
};

export function RecentReports({ reports }: RecentReportsProps) {
  return (
    <Card className="overflow-hidden border-border/70 shadow-sm">
      <CardHeader className="border-b bg-muted/15">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <FileCheck2 className="size-5" />
            </div>

            <div>
              <CardTitle className="text-lg">Recent reports</CardTitle>

              <CardDescription className="mt-1">
                Latest finalized synthesis snapshots.
              </CardDescription>
            </div>
          </div>

          <Button variant="ghost" size="sm" className="shrink-0">
            <Link href="/reports" className="flex gap-1">
              View all
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {reports.length === 0 ? (
          <EmptyRecentReports />
        ) : (
          <div className="divide-y">
            {reports.map((report) => (
              <Link
                key={report.id}
                href={`/reports/${report.id}`}
                className="group relative block p-5 transition-colors hover:bg-primary/2.5"
              >
                <div className="absolute inset-y-4 left-0 w-0.5 scale-y-0 rounded-full bg-emerald-500 transition-transform duration-200 group-hover:scale-y-100" />

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-semibold transition-colors group-hover:text-primary">
                        {report.title}
                      </p>

                      <Badge
                        variant="outline"
                        className="gap-1.5 rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                      >
                        <ShieldCheck className="size-3.5" />
                        Final
                      </Badge>
                    </div>

                    <p className="mt-1 truncate text-sm text-muted-foreground">
                      {report.dataset.name}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="size-3.5 text-primary" />
                        {report.approvedThemeCount} approved findings
                      </span>

                      <span className="flex items-center gap-1.5">
                        <MessageSquareText className="size-3.5 text-primary" />
                        {report.totalFeedbackCount} feedback records
                      </span>

                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="size-3.5 text-primary" />

                        {formatDashboardDate(report.createdAt)}
                      </span>
                    </div>
                  </div>

                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-all duration-200 group-hover:translate-x-1 group-hover:text-primary" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyRecentReports() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
        <FileCheck2 className="size-5" />
      </div>

      <p className="mt-4 font-semibold">No finalized reports</p>

      <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
        Complete human review and create a final report from an eligible
        dataset.
      </p>

      <Button variant="outline" size="sm" className="mt-5">
        <Link href="/reports">View report readiness</Link>
      </Button>
    </div>
  );
}
