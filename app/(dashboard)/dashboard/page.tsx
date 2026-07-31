import type { Metadata } from "next";
import { ArrowRight, ShieldAlert } from "lucide-react";
import Link from "next/link";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardMetrics } from "@/components/dashboard/dashboard-metrics";
import { RecentDatasets } from "@/components/dashboard/recent-datasets";
import { RecentReports } from "@/components/dashboard/recent-reports";
import { ReviewAttentionQueue } from "@/components/dashboard/review-attention-queue";
import { Button } from "@/components/ui/button";
import { getDashboardData } from "@/services/dashboard.service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Monitor feedback datasets, synthesis workflows, human review progress, and finalized reports.",
};

export default async function DashboardPage() {
  const dashboard = await getDashboardData();

  return (
    <div className="space-y-8">
      <DashboardHeader metrics={dashboard.metrics} />

      <DashboardMetrics metrics={dashboard.metrics} />

      {dashboard.metrics.failedWorkflowCount > 0 && (
        <WorkflowFailureAlert count={dashboard.metrics.failedWorkflowCount} />
      )}

      <ReviewAttentionQueue datasets={dashboard.reviewQueue} />

      <section aria-labelledby="recent-activity-heading" className="space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Workspace activity
          </p>

          <h2
            id="recent-activity-heading"
            className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
          >
            Recent activity
          </h2>

          <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
            Continue working with recently updated datasets or open the latest
            finalized reports.
          </p>
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <RecentDatasets datasets={dashboard.recentDatasets} />

          <RecentReports reports={dashboard.recentReports} />
        </div>
      </section>
    </div>
  );
}

function WorkflowFailureAlert({ count }: { count: number }) {
  return (
    <section
      role="alert"
      className="relative overflow-hidden rounded-2xl border border-red-200 bg-linear-to-r from-red-50 via-background to-background p-5 shadow-sm dark:border-red-900 dark:from-red-950/30"
    >
      <div className="absolute left-0 top-0 h-full w-1 bg-red-500" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-600 dark:text-red-400">
            <ShieldAlert className="size-5" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-semibold text-red-950 dark:text-red-100">
                Workflow attention required
              </h2>

              <span className="rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-950 dark:text-red-300">
                {count} failed
              </span>
            </div>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-red-700 dark:text-red-300">
              {count} synthesis{" "}
              {count === 1 ? "workflow requires" : "workflows require"} review.
              Open the affected datasets to inspect validation, provider, or
              persistence logs.
            </p>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          className="shrink-0 border-red-200 bg-background text-red-700 hover:bg-red-50 hover:text-red-800 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
        >
          <Link href="/datasets" className="flex gap-1">
            Review datasets
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
