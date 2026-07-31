import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  XCircle,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  calculateDatasetReviewSummary,
  formatRelativeDashboardDate,
} from "@/lib/dashboard/dashboard-utils";
import type { DashboardData } from "@/services/dashboard.service";

type ReviewAttentionQueueProps = {
  datasets: DashboardData["reviewQueue"];
};

export function ReviewAttentionQueue({ datasets }: ReviewAttentionQueueProps) {
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="size-5" />
            Review attention
          </CardTitle>

          <p className="mt-1 text-sm text-muted-foreground">
            Datasets containing themes that still require human review.
          </p>
        </div>

        {datasets.length > 0 && (
          <Badge variant="secondary">{datasets.length} active</Badge>
        )}
      </CardHeader>

      <CardContent>
        {datasets.length === 0 ? (
          <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed text-center">
            <CheckCircle2 className="size-7 text-emerald-600" />

            <p className="mt-3 font-medium">All theme reviews are complete</p>

            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              There are no generated themes waiting for approval or rejection.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {datasets.map((dataset) => {
              const summary = calculateDatasetReviewSummary(dataset.themes);

              return (
                <article key={dataset.id} className="rounded-xl border p-4">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate font-semibold">
                          {dataset.name}
                        </h3>

                        <Badge
                          variant="outline"
                          className="border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
                        >
                          <Clock3 className="size-3.5" />
                          {summary.generated} pending
                        </Badge>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                        <span>
                          {dataset._count.feedbackItems} feedback records
                        </span>

                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="size-3.5" />
                          {summary.approved} approved
                        </span>

                        <span className="flex items-center gap-1">
                          <XCircle className="size-3.5" />
                          {summary.rejected} rejected
                        </span>

                        <span>
                          Updated{" "}
                          {formatRelativeDashboardDate(dataset.updatedAt)}
                        </span>
                      </div>

                      <div className="mt-4 max-w-xl">
                        <div className="mb-2 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">
                            Review progress
                          </span>

                          <span className="font-medium">
                            {summary.percentage}%
                          </span>
                        </div>

                        <Progress value={summary.percentage} />
                      </div>
                    </div>

                    <Button size="sm" className="shrink-0">
                      <Link href={`/datasets/${dataset.id}`}>
                        Continue review
                        <ArrowRight className="size-4" />
                      </Link>
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
