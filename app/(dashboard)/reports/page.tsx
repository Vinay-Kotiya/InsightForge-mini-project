import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Database,
  FileCheck2,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { DatasetsReadyForReport } from "@/components/reports/datasets-ready-for-report";
import { EmptyReports } from "@/components/reports/empty-reports";
import { ReportListCard } from "@/components/reports/report-list-card";
import { ReportsMetrics } from "@/components/reports/reports-metrics";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getReportsPageData } from "@/services/reports-list.service";

export const metadata: Metadata = {
  title: "Reports",
  description:
    "Browse finalized product-feedback synthesis reports with immutable findings and supporting evidence.",
};

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const data = await getReportsPageData();

  return (
    <div className="space-y-8">
      <ReportsPageHeader reportCount={data.metrics.reportCount} />

      <ReportsMetrics metrics={data.metrics} />

      <DatasetsReadyForReport datasets={data.datasetsReadyForReport} />

      <section
        aria-labelledby="finalized-reports-heading"
        className="space-y-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Report library
            </p>

            <h2
              id="finalized-reports-heading"
              className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Finalized reports
            </h2>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              Open a report to review approved findings, historical comparisons,
              and captured citation snapshots.
            </p>
          </div>

          {data.reports.length > 0 && (
            <Badge
              variant="outline"
              className="w-fit rounded-full bg-background px-3"
            >
              {data.reports.length}{" "}
              {data.reports.length === 1 ? "report" : "reports"}
            </Badge>
          )}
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
    </div>
  );
}

function ReportsPageHeader({ reportCount }: { reportCount: number }) {
  return (
    <header className="relative overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-blue-400 to-cyan-400" />

      <div className="absolute right-0 top-0 hidden size-72 translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/8 blur-3xl lg:block" />

      <div className="relative flex flex-col gap-7 p-6 sm:p-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-primary/20 bg-primary/5 text-primary"
            >
              <ShieldCheck className="size-3.5" />
              Immutable snapshots
            </Badge>

            <Badge variant="secondary" className="rounded-full">
              {reportCount} finalized
            </Badge>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Reviewed intelligence
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Synthesis reports
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Browse evidence-backed reports created from approved themes. Each
            report preserves an immutable snapshot of its findings and
            supporting feedback.
          </p>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <FileCheck2 className="size-4 text-primary" />
              Human-reviewed findings
            </span>

            <span className="flex items-center gap-1.5">
              <Sparkles className="size-4 text-primary" />
              Verified AI synthesis
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" className="bg-background/80">
            <Link href="/datasets" className="flex gap-1">
              <Database className="size-4" />
              View datasets
            </Link>
          </Button>

          <Button className="shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <Link href="/datasets/new" className="flex gap-1">
              <Plus className="size-4" />
              Upload feedback
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
