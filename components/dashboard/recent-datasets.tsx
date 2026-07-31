import Link from "next/link";
import {
  ArrowRight,
  Database,
  FileText,
  MessageSquareText,
  Plus,
  Sparkles,
} from "lucide-react";

import { DatasetStatusBadge } from "@/components/datasets/dataset-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  calculateDatasetReviewSummary,
  formatDashboardDate,
} from "@/lib/dashboard/dashboard-utils";
import type { DashboardData } from "@/services/dashboard.service";

type RecentDatasetsProps = {
  datasets: DashboardData["recentDatasets"];
};

export function RecentDatasets({ datasets }: RecentDatasetsProps) {
  return (
    <Card className="overflow-hidden border-border/70 shadow-sm">
      <CardHeader className="border-b bg-muted/15">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Database className="size-5" />
            </div>

            <div>
              <CardTitle className="text-lg">Recent datasets</CardTitle>

              <CardDescription className="mt-1">
                Recently uploaded or modified feedback collections.
              </CardDescription>
            </div>
          </div>

          <Button variant="ghost" size="sm" className="shrink-0">
            <Link href="/datasets" className="flex gap-1">
              View all
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {datasets.length === 0 ? (
          <EmptyRecentDatasets />
        ) : (
          <div className="divide-y">
            {datasets.map((dataset) => {
              const review = calculateDatasetReviewSummary(dataset.themes);

              return (
                <Link
                  key={dataset.id}
                  href={`/datasets/${dataset.id}`}
                  className="group relative block p-5 transition-colors hover:bg-primary/2.5"
                >
                  <div className="absolute inset-y-4 left-0 w-0.5 scale-y-0 rounded-full bg-primary transition-transform duration-200 group-hover:scale-y-100" />

                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-semibold transition-colors group-hover:text-primary">
                          {dataset.name}
                        </p>

                        <DatasetStatusBadge status={dataset.status} />

                        {review.generated > 0 && (
                          <Badge variant="secondary" className="rounded-full">
                            {review.generated} pending
                          </Badge>
                        )}
                      </div>

                      <p className="mt-1 truncate text-sm text-muted-foreground">
                        {dataset.originalFileName}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <MessageSquareText className="size-3.5 text-primary" />
                          {dataset._count.feedbackItems} feedback
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Sparkles className="size-3.5 text-primary" />
                          {review.activeCount} active themes
                        </span>

                        <span className="flex items-center gap-1.5">
                          <FileText className="size-3.5 text-primary" />
                          {dataset._count.reports} reports
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center justify-between gap-3 sm:block sm:text-right">
                      <p className="text-xs text-muted-foreground">
                        {formatDashboardDate(dataset.updatedAt)}
                      </p>

                      <ArrowRight className="size-4 text-muted-foreground transition-all duration-200 group-hover:translate-x-1 group-hover:text-primary sm:ml-auto sm:mt-2" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyRecentDatasets() {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Database className="size-5" />
      </div>

      <p className="mt-4 font-semibold">No datasets uploaded</p>

      <p className="mt-1 max-w-sm text-sm leading-6 text-muted-foreground">
        Upload your first feedback CSV to begin validation and synthesis.
      </p>

      <Button className="mt-5" size="sm">
        <Link href="/datasets/new">
          <Plus className="size-4" />
          Upload dataset
        </Link>
      </Button>
    </div>
  );
}
