import type { Metadata } from "next";
import Link from "next/link";
import { Database, Plus } from "lucide-react";

import { AppHeader } from "@/components/layouts/app-header";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { DatasetsReadyForReport } from "@/components/reports/datasets-ready-for-report";
import { EmptyReports } from "@/components/reports/empty-reports";
import { ReportListCard } from "@/components/reports/report-list-card";
import { ReportsMetrics } from "@/components/reports/reports-metrics";
import { Button } from "@/components/ui/button";
import { getReportsPageData } from "@/services/reports-list.service";

export const metadata: Metadata = {
  title: "Reports | InsightForge",
  description: "View finalized product-feedback synthesis reports.",
};

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const data = await getReportsPageData();

  return (
    <div className="flex min-h-screen bg-muted/20">
      <AppSidebar />

      <div className="min-w-0 flex-1">
        <AppHeader />

        <main className="mx-auto w-full max-w-[1600px] space-y-8 p-4 md:p-6 lg:p-8">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-primary">
                Reviewed intelligence
              </p>

              <h1 className="mt-1 text-3xl font-semibold tracking-tight">
                Synthesis reports
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Browse finalized, immutable reports containing approved themes
                and verified feedback citation snapshots.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline">
                <Link href="/datasets" className="flex gap-1">
                  <Database className="size-4" />
                  View datasets
                </Link>
              </Button>

              <Button>
                <Link href="/datasets/new" className="flex gap-1">
                  <Plus className="size-4" />
                  Upload feedback
                </Link>
              </Button>
            </div>
          </header>

          <ReportsMetrics metrics={data.metrics} />

          <DatasetsReadyForReport datasets={data.datasetsReadyForReport} />

          <section className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold">Finalized reports</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Open a report to inspect its approved findings and captured
                supporting evidence.
              </p>
            </div>

            {data.reports.length === 0 ? (
              <EmptyReports />
            ) : (
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {data.reports.map((report) => (
                  <ReportListCard key={report.id} report={report} />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
