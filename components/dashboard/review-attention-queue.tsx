import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  MessageSquareText,
  Sparkles,
  XCircle,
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
    <section aria-labelledby="review-attention-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Human review
          </p>

          <h2
            id="review-attention-heading"
            className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Review attention
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Prioritize datasets that contain generated themes awaiting approval,
            rejection, merge, or split decisions.
          </p>
        </div>

        {datasets.length > 0 && (
          <Badge
            variant="outline"
            className="w-fit gap-1.5 rounded-full border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
          >
            <Clock3 className="size-3.5" />
            {datasets.length}{" "}
            {datasets.length === 1 ? "dataset requires" : "datasets require"}{" "}
            review
          </Badge>
        )}
      </div>

      {datasets.length === 0 ? (
        <ReviewQueueEmptyState />
      ) : (
        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardHeader className="border-b bg-muted/15">
            <div className="flex items-start gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                <ClipboardCheck className="size-5" />
              </div>

              <div>
                <CardTitle className="text-lg">Active review queue</CardTitle>

                <CardDescription className="mt-1">
                  Complete all pending decisions before creating a final report.
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <div className="divide-y">
              {datasets.map((dataset) => {
                const summary = calculateDatasetReviewSummary(dataset.themes);

                return (
                  <article
                    key={dataset.id}
                    className="group relative p-5 transition-colors hover:bg-primary/2.5 sm:p-6"
                  >
                    <div className="absolute inset-y-4 left-0 w-0.5 scale-y-0 rounded-full bg-amber-500 transition-transform duration-200 group-hover:scale-y-100" />

                    <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="truncate font-semibold">
                            {dataset.name}
                          </h3>

                          <Badge
                            variant="outline"
                            className="gap-1.5 rounded-full border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
                          >
                            <Clock3 className="size-3.5" />
                            {summary.generated} pending
                          </Badge>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1.5">
                            <MessageSquareText className="size-3.5" />
                            {dataset._count.feedbackItems} feedback
                          </span>

                          <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="size-3.5" />
                            {summary.approved} approved
                          </span>

                          <span className="flex items-center gap-1.5 text-red-600 dark:text-red-400">
                            <XCircle className="size-3.5" />
                            {summary.rejected} rejected
                          </span>

                          <span>
                            Updated{" "}
                            {formatRelativeDashboardDate(dataset.updatedAt)}
                          </span>
                        </div>

                        <div className="mt-4 max-w-2xl">
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">
                              Human review progress
                            </span>

                            <span className="font-medium">
                              {summary.percentage}%
                            </span>
                          </div>

                          <Progress
                            value={summary.percentage}
                            className="h-1.5"
                          />
                        </div>
                      </div>

                      <Button size="sm" className="shrink-0 shadow-sm">
                        <Link
                          href={`/datasets/${dataset.id}`}
                          className="flex gap-1"
                        >
                          Continue review
                          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </Link>
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}

function ReviewQueueEmptyState() {
  return (
    <Card className="overflow-hidden border-emerald-200/70 bg-linear-to-br from-emerald-50/60 via-background to-background dark:border-emerald-900 dark:from-emerald-950/20">
      <CardContent className="flex min-h-60 flex-col items-center justify-center p-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
          <CheckCircle2 className="size-6" />
        </div>

        <h3 className="mt-5 text-lg font-semibold">
          All theme reviews are complete
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          No generated themes are currently waiting for approval or rejection.
          Reviewed datasets may now be eligible for report creation.
        </p>

        <Button variant="outline" size="sm" className="mt-5 bg-background">
          <Link href="/reports" className="flex gap-1">
            <Sparkles className="size-4" />
            View report readiness
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
