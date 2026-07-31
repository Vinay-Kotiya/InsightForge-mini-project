import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { DashboardMetrics } from "@/components/dashboard/dashboard-metrics";
import { RecentDatasets } from "@/components/dashboard/recent-datasets";
import { RecentReports } from "@/components/dashboard/recent-reports";
import { ReviewAttentionQueue } from "@/components/dashboard/review-attention-queue";
import { AppHeader } from "@/components/layouts/app-header";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { getDashboardData } from "@/services/dashboard.service";
import { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Dashboard | InsightForge",
  description:
    "Monitor feedback datasets, synthesis results, human review progress, and finalized reports.",
};
export default async function DashboardPage() {
  const dashboard = await getDashboardData();

  return (
    <div className="flex min-h-screen bg-muted/20">
      <AppSidebar />

      <div className="min-w-0 flex-1">
        <AppHeader />

        <main className="mx-auto w-full max-w-[1600px] space-y-8 p-4 md:p-6 lg:p-8">
          <DashboardHeader />

          <DashboardMetrics metrics={dashboard.metrics} />

          <ReviewAttentionQueue datasets={dashboard.reviewQueue} />

          <div className="grid gap-6 xl:grid-cols-2">
            <RecentDatasets datasets={dashboard.recentDatasets} />

            <RecentReports reports={dashboard.recentReports} />
          </div>

          {dashboard.metrics.failedWorkflowCount > 0 && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
              {dashboard.metrics.failedWorkflowCount} synthesis{" "}
              {dashboard.metrics.failedWorkflowCount === 1
                ? "workflow requires"
                : "workflows require"}{" "}
              attention.
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
