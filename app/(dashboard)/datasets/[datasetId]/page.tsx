import type { Metadata } from "next";

import { notFound } from "next/navigation";
import {
  BrainCircuit,
  CalendarDays,
  Database,
  FileCheck2,
  FileSpreadsheet,
  History,
  MessageSquareText,
  Sparkles,
  Users,
} from "lucide-react";

import { DatasetStatusBadge } from "@/components/datasets/dataset-status-badge";
import { CreateReportDialog } from "@/components/reports/create-report-dialog";
import { ReviewHistory } from "@/components/review/review-history";
import { ReviewProgress } from "@/components/review/review-progress";
import { RunSynthesisButton } from "@/components/synthesis/run-synthesis-button";
import { SynthesisResults } from "@/components/synthesis/synthesis-results";
import { Badge } from "@/components/ui/badge";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { calculateFeedbackMetrics } from "@/lib/analytics/feedback-metrics";
import { calculateReviewSummary } from "@/lib/review/review-summary";
import { getDatasetById } from "@/services/dataset.service";
import { DatasetStatus } from "@/lib/generated/prisma/enums";

type DatasetDetailsPageProps = {
  params: Promise<{
    datasetId: string;
  }>;
};

export async function generateMetadata({
  params,
}: DatasetDetailsPageProps): Promise<Metadata> {
  const { datasetId } = await params;
  const dataset = await getDatasetById(datasetId);

  return {
    title: dataset ? `${dataset.name} | Dataset` : "Dataset",
    description:
      "Review feedback, manage synthesized themes, and create an evidence-backed report.",
  };
}

export default async function DatasetDetailsPage({
  params,
}: DatasetDetailsPageProps) {
  const { datasetId } = await params;
  const dataset = await getDatasetById(datasetId);

  if (!dataset) {
    notFound();
  }

  const metrics = calculateFeedbackMetrics(
    dataset.feedbackItems.map((feedback) => ({
      id: feedback.id,
      referenceId: feedback.referenceId,
      feedbackText: feedback.feedbackText,
      source: feedback.source,
      userType: feedback.userType,
      productArea: feedback.productArea,
      feedbackDate: feedback.feedbackDate,
      rating: feedback.rating,
    })),
  );

  const reviewSummary = calculateReviewSummary(dataset.themes);

  const canRunSynthesis =
    dataset.status !== "PROCESSING" && dataset.feedbackItems.length > 0;

  const activeThemeCount =
    reviewSummary.generated + reviewSummary.approved + reviewSummary.rejected;

  return (
    <div className="space-y-8">
      <DatasetPageHeader
        dataset={{
          id: dataset.id,
          name: dataset.name,
          originalFileName: dataset.originalFileName,
          status: dataset.status,
          createdAt: dataset.createdAt,
          feedbackCount: dataset._count.feedbackItems,
        }}
        canRunSynthesis={canRunSynthesis}
        reviewSummary={reviewSummary}
      />

      <DatasetOverview
        feedbackCount={dataset._count.feedbackItems}
        activeThemeCount={activeThemeCount}
        reportCount={dataset._count.reports}
        sourceCount={metrics.sourceDistribution.length}
        userTypeCount={metrics.userTypeDistribution.length}
        uploadedAt={dataset.createdAt}
      />

      <section aria-labelledby="review-workflow-heading" className="space-y-6">
        <SectionHeading
          id="review-workflow-heading"
          eyebrow="Human review"
          title="Synthesis review workflow"
          description="Review AI-generated findings, inspect supporting evidence, and make the final human decisions."
          icon={BrainCircuit}
        />

        <ReviewProgress summary={reviewSummary} />

        <SynthesisResults datasetId={dataset.id} themes={dataset.themes} />

        <ReviewHistory events={dataset.reviewEvents} />
      </section>

      <section aria-labelledby="source-feedback-heading" className="space-y-4">
        <SectionHeading
          id="source-feedback-heading"
          eyebrow="Evidence"
          title="Source feedback"
          description="Original feedback records used for deterministic analytics and AI-assisted synthesis."
          icon={MessageSquareText}
          action={
            <Badge variant="secondary" className="rounded-full px-3">
              {dataset.feedbackItems.length} records
            </Badge>
          }
        />

        <SourceFeedbackTable feedbackItems={dataset.feedbackItems} />
      </section>

      {dataset.workflowRuns.length > 0 && (
        <section
          aria-labelledby="workflow-history-heading"
          className="space-y-4"
        >
          <SectionHeading
            id="workflow-history-heading"
            eyebrow="System audit"
            title="Workflow execution history"
            description="Technical logs for synthesis runs, citation verification, persistence, and workflow failures."
            icon={History}
          />

          <WorkflowHistory workflowRuns={dataset.workflowRuns} />
        </section>
      )}
    </div>
  );
}

type DatasetPageHeaderProps = {
  dataset: {
    id: string;
    name: string;
    originalFileName: string;
    status: DatasetStatus;
    createdAt: Date;
    feedbackCount: number;
  };
  canRunSynthesis: boolean;
  reviewSummary: ReturnType<typeof calculateReviewSummary>;
};

function DatasetPageHeader({
  dataset,
  canRunSynthesis,
  reviewSummary,
}: DatasetPageHeaderProps) {
  return (
    <header className="space-y-5">
      <div className="relative overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary via-blue-400 to-cyan-400" />

        <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between lg:p-8">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <DatasetStatusBadge status={dataset.status} />

              <Badge
                variant="outline"
                className="gap-1.5 rounded-full bg-background/60"
              >
                <FileSpreadsheet className="size-3.5" />
                CSV dataset
              </Badge>

              {reviewSummary.isReviewComplete && (
                <Badge className="gap-1.5 rounded-full bg-emerald-600 text-white hover:bg-emerald-600">
                  <FileCheck2 className="size-3.5" />
                  Review complete
                </Badge>
              )}
            </div>

            <h1 className="mt-4 max-w-4xl text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
              {dataset.name}
            </h1>

            <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground sm:text-base">
              Review AI-assisted themes, validate their supporting evidence, and
              create an immutable synthesis report.
            </p>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <FileSpreadsheet className="size-4" />
                {dataset.originalFileName}
              </span>

              <span className="flex items-center gap-1.5">
                <Database className="size-4" />
                {dataset.feedbackCount} feedback records
              </span>

              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-4" />
                Uploaded {formatDate(dataset.createdAt)}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-2 sm:flex-row lg:flex-col xl:flex-row">
            <RunSynthesisButton
              datasetId={dataset.id}
              disabled={!canRunSynthesis}
            />

            <CreateReportDialog
              datasetId={dataset.id}
              datasetName={dataset.name}
              canCreateReport={reviewSummary.canCreateReport}
              pendingThemeCount={reviewSummary.generated}
              approvedThemeCount={reviewSummary.approved}
            />
          </div>
        </div>
      </div>
    </header>
  );
}

type DatasetOverviewProps = {
  feedbackCount: number;
  activeThemeCount: number;
  reportCount: number;
  sourceCount: number;
  userTypeCount: number;
  uploadedAt: Date;
};

function DatasetOverview({
  feedbackCount,
  activeThemeCount,
  reportCount,
  sourceCount,
  userTypeCount,
  uploadedAt,
}: DatasetOverviewProps) {
  const items = [
    {
      title: "Feedback records",
      value: feedbackCount,
      description: "Validated source comments",
      icon: MessageSquareText,
    },
    {
      title: "Active themes",
      value: activeThemeCount,
      description: "Non-archived findings",
      icon: BrainCircuit,
    },
    {
      title: "Reports",
      value: reportCount,
      description: "Saved report snapshots",
      icon: FileCheck2,
    },
    {
      title: "Feedback sources",
      value: sourceCount,
      description: "Distinct channels",
      icon: FileSpreadsheet,
    },
    {
      title: "User types",
      value: userTypeCount,
      description: "Distinct user segments",
      icon: Users,
    },
    {
      title: "Uploaded",
      value: formatDate(uploadedAt),
      description: "Dataset creation date",
      icon: CalendarDays,
    },
  ];

  return (
    <section
      aria-label="Dataset overview"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 "
    >
      {items.map((item) => (
        <InformationCard key={item.title} {...item} />
      ))}
    </section>
  );
}

type InformationCardProps = {
  title: string;
  value: string | number;
  description: string;
  icon: React.ComponentType<{
    className?: string;
  }>;
};

function InformationCard({
  title,
  value,
  description,
  icon: Icon,
}: InformationCardProps) {
  return (
    <Card className="group relative overflow-hidden border-border/70 bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-md">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>

            <p className="mt-2 truncate text-2xl font-semibold tracking-tight">
              {typeof value === "number"
                ? value.toLocaleString("en-IN")
                : value}
            </p>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {description}
            </p>
          </div>

          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/8 text-primary transition-all duration-300 group-hover:scale-105 group-hover:bg-primary/12">
            <Icon className="size-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

type SectionHeadingProps = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: React.ComponentType<{
    className?: string;
  }>;
  action?: React.ReactNode;
};

function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  icon: Icon,
  action,
}: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex min-w-0 items-start gap-3">
        <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/8 text-primary">
          <Icon className="size-5" />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            {eyebrow}
          </p>

          <h2
            id={id}
            className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl"
          >
            {title}
          </h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

type SourceFeedbackTableProps = {
  feedbackItems: Array<{
    id: string;
    referenceId: string;
    feedbackText: string;
    source: string;
    userType: string;
    productArea: string;
    feedbackDate: Date;
    rating: number | null;
  }>;
};

function SourceFeedbackTable({ feedbackItems }: SourceFeedbackTableProps) {
  return (
    <Card className="overflow-hidden border-border/70 shadow-sm">
      <CardHeader className="border-b bg-muted/20">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Feedback evidence</CardTitle>

            <CardDescription>
              Complete source records retained for theme verification and
              review.
            </CardDescription>
          </div>

          <Badge variant="outline" className="w-fit rounded-full bg-background">
            {feedbackItems.length} total
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <div className="max-h-[640px] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-muted/95 backdrop-blur">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-36">Reference</TableHead>

                <TableHead className="min-w-80">Feedback</TableHead>

                <TableHead>Source</TableHead>
                <TableHead>User type</TableHead>
                <TableHead>Product area</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-center">Rating</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {feedbackItems.map((feedback) => (
                <TableRow key={feedback.id} className="group transition-colors">
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className="font-mono text-[11px]"
                    >
                      {feedback.referenceId}
                    </Badge>
                  </TableCell>

                  <TableCell className="max-w-xl whitespace-normal py-4">
                    <p className="line-clamp-3 text-sm leading-6">
                      {feedback.feedbackText}
                    </p>
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline">{feedback.source}</Badge>
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {feedback.userType}
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {feedback.productArea}
                  </TableCell>

                  <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                    {formatDate(feedback.feedbackDate)}
                  </TableCell>

                  <TableCell className="text-center">
                    {feedback.rating === null ? (
                      <span className="text-muted-foreground">—</span>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="min-w-9 justify-center"
                      >
                        {feedback.rating}
                      </Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

type WorkflowHistoryProps = {
  workflowRuns: Array<{
    id: string;
    workflowType: string;
    status: string;
    createdAt: Date;
    completedAt: Date | null;
    errorMessage: string | null;
    logs: Array<{
      id: string;
      step: string;
      level: string;
      message: string;
      createdAt: Date;
    }>;
  }>;
};

function WorkflowHistory({ workflowRuns }: WorkflowHistoryProps) {
  return (
    <div className="space-y-4">
      {workflowRuns.map((workflowRun) => {
        const isFailed = workflowRun.status === "FAILED";

        return (
          <Card
            key={workflowRun.id}
            className="overflow-hidden border-border/70 shadow-sm"
          >
            <CardHeader className="border-b bg-muted/20">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base">
                      {formatEnumLabel(workflowRun.workflowType)}
                    </CardTitle>

                    <WorkflowStatusBadge status={workflowRun.status} />
                  </div>

                  <CardDescription className="mt-2">
                    Started {formatDateTime(workflowRun.createdAt)}
                    {workflowRun.completedAt
                      ? ` · Completed ${formatDateTime(
                          workflowRun.completedAt,
                        )}`
                      : ""}
                  </CardDescription>
                </div>

                <Badge
                  variant="outline"
                  className="w-fit font-mono text-[11px]"
                >
                  {workflowRun.id.slice(0, 12)}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4 p-5">
              {isFailed && workflowRun.errorMessage && (
                <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
                  {workflowRun.errorMessage}
                </div>
              )}

              <div className="relative space-y-0">
                <div className="absolute bottom-4 left-[15px] top-4 w-px bg-border" />

                {workflowRun.logs.map((log, index) => (
                  <div
                    key={log.id}
                    className="relative flex gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div
                      className={[
                        "relative z-10 mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border bg-background",
                        getLogDotClass(log.level),
                      ].join(" ")}
                    >
                      <span className="size-2 rounded-full bg-current" />
                    </div>

                    <div className="min-w-0 flex-1 rounded-xl border bg-card p-4 transition-colors hover:bg-muted/20">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge
                            variant="secondary"
                            className="font-mono text-[11px]"
                          >
                            {log.step}
                          </Badge>

                          <span className="text-xs text-muted-foreground">
                            Step {index + 1}
                          </span>
                        </div>

                        <time className="text-xs text-muted-foreground">
                          {formatDateTime(log.createdAt)}
                        </time>
                      </div>

                      <p className="mt-2 text-sm leading-6">{log.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

function WorkflowStatusBadge({ status }: { status: string }) {
  const className =
    status === "COMPLETED"
      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
      : status === "FAILED"
        ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        : "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300";

  return (
    <Badge variant="outline" className={className}>
      <Sparkles className="size-3.5" />
      {formatEnumLabel(status)}
    </Badge>
  );
}

function getLogDotClass(level: string) {
  if (level === "ERROR") {
    return "border-red-200 text-red-600 dark:border-red-900 dark:text-red-400";
  }

  if (level === "WARN") {
    return "border-amber-200 text-amber-600 dark:border-amber-900 dark:text-amber-400";
  }

  return "border-blue-200 text-blue-600 dark:border-blue-900 dark:text-blue-400";
}

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatEnumLabel(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
