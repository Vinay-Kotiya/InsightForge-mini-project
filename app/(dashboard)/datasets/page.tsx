import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Database,
  FileCheck2,
  FileSpreadsheet,
  Layers3,
  MessageSquareText,
  Plus,
  ShieldCheck,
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
import { Progress } from "@/components/ui/progress";
import { calculateDatasetReviewSummary } from "@/lib/dashboard/dashboard-utils";
import { getDatasets } from "@/services/dataset.service";

export const metadata: Metadata = {
  title: "Datasets",
  description:
    "Upload, review, and manage product-feedback datasets and synthesis workflows.",
};

export const dynamic = "force-dynamic";

export default async function DatasetsPage() {
  const datasets = await getDatasets();

  // console.log("Datasets =============================>",datasets

  const metrics = calculatePageMetrics(datasets);

  return (
    <div className="space-y-8">
      <DatasetsPageHeader datasetCount={datasets.length} />

      {datasets.length > 0 && <DatasetPageMetrics metrics={metrics} />}

      <section aria-labelledby="dataset-library-heading" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Feedback workspace
            </p>

            <h2
              id="dataset-library-heading"
              className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
            >
              Dataset library
            </h2>

            <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
              Open a dataset to inspect source feedback, run synthesis, complete
              human review, and create an immutable report.
            </p>
          </div>

          {datasets.length > 0 && (
            <Badge
              variant="outline"
              className="w-fit rounded-full bg-background px-3"
            >
              {datasets.length} {datasets.length === 1 ? "dataset" : "datasets"}
            </Badge>
          )}
        </div>

        {datasets.length === 0 ? (
          <EmptyDatasets />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {datasets.map((dataset) => (
              <DatasetCard key={dataset.id} dataset={dataset} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

type DatasetItem = Awaited<ReturnType<typeof getDatasets>>[number];

type DatasetsPageHeaderProps = {
  datasetCount: number;
};

function DatasetsPageHeader({ datasetCount }: DatasetsPageHeaderProps) {
  return (
    <header className="relative overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary via-blue-400 to-cyan-400" />

      <div className="absolute right-0 top-0 hidden size-72 translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/8 blur-3xl lg:block" />

      <div className="relative flex flex-col gap-7 p-6 sm:p-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-primary/20 bg-primary/5 text-primary"
            >
              <Database className="size-3.5" />
              Feedback intelligence
            </Badge>

            <Badge variant="secondary" className="rounded-full">
              {datasetCount} {datasetCount === 1 ? "dataset" : "datasets"}
            </Badge>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Source collections
          </p>

          <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
            Product feedback datasets
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Upload structured feedback, validate source records, generate
            evidence-linked themes, and manage the complete human-review
            workflow.
          </p>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-4 text-primary" />
              Validated CSV imports
            </span>

            <span className="flex items-center gap-1.5">
              <Sparkles className="size-4 text-primary" />
              AI-assisted synthesis
            </span>

            <span className="flex items-center gap-1.5">
              <FileCheck2 className="size-4 text-primary" />
              Human-approved reports
            </span>
          </div>
        </div>

        <Button className="shrink-0 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <Link href="/datasets/new" className="flex gap-1">
            <Plus className="size-4" />
            Upload feedback
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </header>
  );
}

type DatasetPageMetricsProps = {
  metrics: {
    datasetCount: number;
    feedbackCount: number;
    activeThemeCount: number;
    reportCount: number;
  };
};

function DatasetPageMetrics({ metrics }: DatasetPageMetricsProps) {
  const items = [
    {
      label: "Datasets",
      value: metrics.datasetCount,
      description: "Uploaded feedback collections",
      icon: Database,
      iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Feedback records",
      value: metrics.feedbackCount,
      description: "Validated source comments",
      icon: MessageSquareText,
      iconClassName: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "Active themes",
      value: metrics.activeThemeCount,
      description: "Non-archived synthesis findings",
      icon: Layers3,
      iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      label: "Final reports",
      value: metrics.reportCount,
      description: "Immutable reviewed snapshots",
      icon: FileCheck2,
      iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <section
      aria-label="Dataset metrics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.label}
            className="group relative overflow-hidden border-border/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </p>

                  <p className="mt-3 text-3xl font-semibold tracking-tight">
                    {item.value.toLocaleString("en-IN")}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <div
                  className={[
                    "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                    "transition-transform duration-300 group-hover:scale-105",
                    item.iconClassName,
                  ].join(" ")}
                >
                  <Icon className="size-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}

function DatasetCard({ dataset }: { dataset: DatasetItem }) {
  const reviewSummary = calculateDatasetReviewSummary(dataset.themes ?? []);

  const activeThemeCount =
    reviewSummary.generated + reviewSummary.approved + reviewSummary.rejected;

  const reviewedThemeCount = reviewSummary.approved + reviewSummary.rejected;

  const reviewPercentage =
    activeThemeCount === 0
      ? 0
      : Math.round((reviewedThemeCount / activeThemeCount) * 100);

  const requiresReview = reviewSummary.generated > 0;

  const isReviewComplete =
    activeThemeCount > 0 && reviewSummary.generated === 0;

  return (
    <Link
      href={`/datasets/${dataset.id}`}
      className="group block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Card className="relative flex h-full overflow-hidden border-border/70 bg-card transition-all duration-300 group-hover:-translate-y-1 group-hover:border-primary/20 group-hover:shadow-lg">
        <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-primary via-blue-400 to-cyan-400 transition-transform duration-300 group-hover:scale-x-100" />

        <div className="absolute right-0 top-0 size-32 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-2xl transition-colors duration-300 group-hover:bg-primary/10" />

        <div className="relative flex w-full flex-col">
          <CardHeader className="space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-sm transition-transform duration-300 group-hover:scale-105">
                <FileSpreadsheet className="size-5" />
              </div>

              <DatasetStatusBadge status={dataset.status} />
            </div>

            <div className="min-w-0">
              <CardTitle className="line-clamp-2 text-xl leading-7 tracking-tight">
                {dataset.name}
              </CardTitle>

              <CardDescription className="mt-2 flex items-center gap-2">
                <FileSpreadsheet className="size-3.5 shrink-0" />

                <span className="truncate">{dataset.originalFileName}</span>
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="flex flex-1 flex-col">
            <div className="grid grid-cols-3 gap-3">
              <DatasetMetric
                label="Feedback"
                value={dataset._count.feedbackItems}
                icon={MessageSquareText}
              />

              <DatasetMetric
                label="Themes"
                value={activeThemeCount}
                icon={Layers3}
              />

              <DatasetMetric
                label="Reports"
                value={dataset._count.reports}
                icon={FileCheck2}
              />
            </div>

            {activeThemeCount > 0 && (
              <div className="mt-5 rounded-2xl border bg-muted/15 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      Human review progress
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {reviewPercentage}% complete
                    </p>
                  </div>

                  {isReviewComplete ? (
                    <Badge className="gap-1.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-600">
                      <FileCheck2 className="size-3.5" />
                      Reviewed
                    </Badge>
                  ) : requiresReview ? (
                    <Badge variant="secondary" className="rounded-full">
                      {reviewSummary.generated} pending
                    </Badge>
                  ) : null}
                </div>

                <Progress
                  value={reviewPercentage}
                  className="mt-3 h-1.5"
                  aria-label={`${reviewPercentage}% review complete`}
                />

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                  <span>{reviewSummary.approved} approved</span>

                  <span>{reviewSummary.rejected} rejected</span>

                  <span>{reviewSummary.generated} pending</span>
                </div>
              </div>
            )}

            <div className="mt-auto flex items-center justify-between gap-4 border-t pt-5">
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays className="size-3.5" />
                Uploaded {formatDate(dataset.createdAt)}
              </div>

              <span className="flex items-center gap-1.5 text-xs font-medium text-primary">
                Open dataset
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-1" />
              </span>
            </div>
          </CardContent>
        </div>
      </Card>
    </Link>
  );
}

type DatasetMetricProps = {
  label: string;
  value: number;
  icon: React.ComponentType<{
    className?: string;
  }>;
};

function DatasetMetric({ label, value, icon: Icon }: DatasetMetricProps) {
  return (
    <div className="rounded-2xl border bg-muted/15 p-3">
      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <Icon className="size-3.5 text-primary" />
        {label}
      </div>

      <p className="mt-2 text-lg font-semibold tracking-tight">
        {value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

function EmptyDatasets() {
  return (
    <div className="relative flex min-h-[440px] overflow-hidden rounded-3xl border border-dashed bg-muted/10 px-6 py-12 text-center">
      <div className="absolute left-1/2 top-0 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/8 blur-3xl" />

      <div className="relative m-auto flex max-w-lg flex-col items-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-xl" />

          <div className="relative flex size-16 items-center justify-center rounded-3xl border bg-background text-primary shadow-sm">
            <FileSpreadsheet className="size-7" />
          </div>
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Feedback workspace
        </p>

        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          No feedback datasets yet
        </h2>

        <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
          Upload a structured CSV to validate product feedback, calculate
          deterministic analytics, and begin AI-assisted theme synthesis.
        </p>

        <div className="mt-5 flex items-center gap-2 rounded-xl border bg-background/80 px-4 py-3 text-xs text-muted-foreground shadow-sm">
          <ShieldCheck className="size-4 text-primary" />
          Feedback is validated before it is stored or sent to the synthesis
          workflow.
        </div>

        <Button className="mt-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <Link href="/datasets/new">
            <Plus className="size-4" />
            Upload first CSV
            <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function calculatePageMetrics(
  datasets: Awaited<ReturnType<typeof getDatasets>>,
) {
  return datasets.reduce(
    (metrics, dataset) => {
      const activeThemeCount =
        dataset.themes?.filter((theme) => theme.status !== "ARCHIVED").length ??
        dataset._count.themes;

      return {
        datasetCount: metrics.datasetCount + 1,

        feedbackCount: metrics.feedbackCount + dataset._count.feedbackItems,

        activeThemeCount: metrics.activeThemeCount + activeThemeCount,

        reportCount: metrics.reportCount + dataset._count.reports,
      };
    },
    {
      datasetCount: 0,
      feedbackCount: 0,
      activeThemeCount: 0,
      reportCount: 0,
    },
  );
}

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
