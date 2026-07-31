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
import type { DashboardData } from "@/services/dashboard.service";

type RecentReportsProps = {
  reports: DashboardData["recentReports"];
};

export function RecentReports({ reports }: RecentReportsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <FileCheck2 className="size-5" />
            Recent reports
          </CardTitle>

          <p className="mt-1 text-sm text-muted-foreground">
            Latest finalized synthesis reports.
          </p>
        </div>

        <Button variant="ghost" size="sm">
          <Link href="/reports" className="flex gap-1">
            View all
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent>
        {reports.length === 0 ? (
          <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed text-center">
            <FileCheck2 className="size-6 text-muted-foreground" />

            <p className="mt-3 font-medium">No finalized reports</p>

            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Complete theme review and create a reviewed report from a dataset.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {reports.map((report) => (
              <Link
                key={report.id}
                href={`/reports/${report.id}`}
                className="group block py-4 first:pt-0 last:pb-0"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium group-hover:underline">
                        {report.title}
                      </p>

                      <Badge variant="outline">Final</Badge>
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">
                      {report.dataset.name}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Sparkles className="size-3.5" />
                        {report.approvedThemeCount} approved themes
                      </span>

                      <span className="flex items-center gap-1">
                        <MessageSquareText className="size-3.5" />
                        {report.totalFeedbackCount} feedback records
                      </span>

                      <span className="flex items-center gap-1">
                        <CalendarDays className="size-3.5" />
                        {formatDashboardDate(report.createdAt)}
                      </span>
                    </div>
                  </div>

                  <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
