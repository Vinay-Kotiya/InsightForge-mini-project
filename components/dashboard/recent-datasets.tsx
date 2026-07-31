import Link from "next/link";
import {
  ArrowRight,
  Database,
  FileText,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

import { DatasetStatusBadge } from "@/components/datasets/dataset-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    <Card>
      <CardHeader className=" flex flex-row items-start justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Database className="size-5" />
            Recent datasets
          </CardTitle>

          <p className="mt-1 text-sm text-muted-foreground">
            Recently uploaded or modified feedback collections.
          </p>
        </div>

        <Button variant="ghost" size="sm">
          <Link href="/datasets" className="flex gap-1">
            View all
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent>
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
                  className="group flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium group-hover:underline">
                        {dataset.name}
                      </p>

                      <DatasetStatusBadge status={dataset.status} />

                      {review.generated > 0 && (
                        <Badge variant="secondary">
                          {review.generated} pending
                        </Badge>
                      )}
                    </div>

                    <p className="mt-1 truncate text-sm text-muted-foreground">
                      {dataset.originalFileName}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MessageSquareText className="size-3.5" />
                        {dataset._count.feedbackItems} feedback
                      </span>

                      <span className="flex items-center gap-1">
                        <Sparkles className="size-3.5" />
                        {dataset._count.themes} themes
                      </span>

                      <span className="flex items-center gap-1">
                        <FileText className="size-3.5" />
                        {dataset._count.reports} reports
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 text-xs text-muted-foreground">
                    {formatDashboardDate(dataset.updatedAt)}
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
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed text-center">
      <Database className="size-6 text-muted-foreground" />

      <p className="mt-3 font-medium">No datasets uploaded</p>

      <p className="mt-1 text-sm text-muted-foreground">
        Upload your first CSV to begin feedback synthesis.
      </p>

      <Button className="mt-4" size="sm">
        <Link href="/datasets/new">Upload dataset</Link>
      </Button>
    </div>
  );
}
