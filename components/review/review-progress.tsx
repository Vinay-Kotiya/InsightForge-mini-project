import {
  Archive,
  CheckCircle2,
  CircleDashed,
  ClipboardCheck,
  XCircle,
} from "lucide-react";

import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReviewSummary } from "@/lib/review/review-summary";

type ReviewProgressProps = {
  summary: ReviewSummary;
};

export function ReviewProgress({ summary }: ReviewProgressProps) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="size-5" />
              Human review progress
            </CardTitle>

            <p className="mt-2 text-sm text-muted-foreground">
              Approve or reject every active theme before creating the final
              report.
            </p>
          </div>

          <div className="rounded-full border bg-muted/40 px-3 py-1 text-sm font-semibold">
            {summary.reviewPercentage}%
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <Progress
          value={summary.reviewPercentage}
          aria-label={`${summary.reviewPercentage}% of themes reviewed`}
        />

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ReviewMetric
            label="Pending"
            value={summary.generated}
            icon={CircleDashed}
          />

          <ReviewMetric
            label="Approved"
            value={summary.approved}
            icon={CheckCircle2}
          />

          <ReviewMetric
            label="Rejected"
            value={summary.rejected}
            icon={XCircle}
          />

          <ReviewMetric
            label="Archived"
            value={summary.archived}
            icon={Archive}
          />
        </div>

        <div className="rounded-lg bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
          {summary.canCreateReport ? (
            <span className="font-medium text-emerald-700 dark:text-emerald-300">
              Review complete. The reviewed report can now be created.
            </span>
          ) : summary.generated > 0 ? (
            <>
              Review{" "}
              <span className="font-semibold text-foreground">
                {summary.generated}
              </span>{" "}
              remaining {summary.generated === 1 ? "theme" : "themes"}.
            </>
          ) : (
            <>Approve at least one theme to create a report.</>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

type ReviewMetricProps = {
  label: string;
  value: number;
  icon: React.ComponentType<{
    className?: string;
  }>;
};

function ReviewMetric({ label, value, icon: Icon }: ReviewMetricProps) {
  return (
    <div className="rounded-xl border bg-background p-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>

        <Icon className="size-4 text-muted-foreground" />
      </div>

      <p className="mt-2 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}
