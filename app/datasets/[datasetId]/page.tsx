import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BrainCircuit,
  CalendarDays,
  FileSpreadsheet,
} from "lucide-react";

import { DatasetStatusBadge } from "@/components/datasets/dataset-status-badge";
// import { AppHeader } from "@/components/layout/app-header";
// import { AppSidebar } from "@/components/layout/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getDatasetById } from "@/services/dataset.service";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { AppHeader } from "@/components/layouts/app-header";

import { RunSynthesisButton } from "@/components/synthesis/run-synthesis-button";
// import { SynthesisResults } from "@/components/synthesis/synthesis-results";

import { calculateFeedbackMetrics } from "@/lib/analytics/feedback-metrics";

import { CreateReportDialog } from "@/components/reports/create-report-dialog";
import { ReviewHistory } from "@/components/review/review-history";
import { ReviewProgress } from "@/components/review/review-progress";
import { SynthesisResults } from "@/components/synthesis/synthesis-results";
import { calculateReviewSummary } from "@/lib/review/review-summary";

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
    title: dataset?.name ?? "Dataset",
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

  return (
    <div className="flex min-h-screen">
      <AppSidebar />

      <div className="min-w-0 flex-1">
        <AppHeader />

        <main className="p-4 md:p-6">
          <Link href="/datasets">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="size-4" />
              Back to datasets
            </Button>
          </Link>

          <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">
                  {dataset.name}
                </h1>

                <DatasetStatusBadge status={dataset.status} />
              </div>

              <p className="mt-2 text-sm text-muted-foreground">
                {dataset.originalFileName}
              </p>
            </div>

            {/* <Button disabled>
              <BrainCircuit className="size-4" />
              Run AI synthesis
            </Button> */}
            <RunSynthesisButton
              datasetId={dataset.id}
              disabled={
                dataset.status === "PROCESSING" ||
                dataset.feedbackItems.length === 0
              }
            />
          </div>
          <div className="space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h1 className="text-3xl font-semibold tracking-tight">
                  {dataset.name}
                </h1>

                <p className="mt-2 text-muted-foreground">
                  Review AI-generated themes and create an evidence-backed
                  report.
                </p>
              </div>

              <CreateReportDialog
                datasetId={dataset.id}
                datasetName={dataset.name}
                canCreateReport={reviewSummary.canCreateReport}
                pendingThemeCount={reviewSummary.generated}
                approvedThemeCount={reviewSummary.approved}
              />
            </div>

            <ReviewProgress summary={reviewSummary} />

            <SynthesisResults datasetId={dataset.id} themes={dataset.themes} />

            <ReviewHistory events={dataset.reviewEvents} />
          </div>
          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <InformationCard
              title="Feedback items"
              value={dataset._count.feedbackItems}
              icon={FileSpreadsheet}
            />

            <InformationCard
              title="Themes"
              value={dataset._count.themes}
              icon={BrainCircuit}
            />

            <InformationCard
              title="Uploaded"
              value={dataset.createdAt.toLocaleDateString("en-IN", {
                dateStyle: "medium",
              })}
              icon={CalendarDays}
            />
            <InformationCard
              title="Sources"
              value={metrics.sourceDistribution.length}
              icon={FileSpreadsheet}
            />

            <InformationCard
              title="User types"
              value={metrics.userTypeDistribution.length}
              icon={FileSpreadsheet}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Source feedback</CardTitle>
            </CardHeader>

            <CardContent>
              <div className="overflow-auto rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Reference</TableHead>
                      <TableHead>Feedback</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>User type</TableHead>
                      <TableHead>Product area</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Rating</TableHead>
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {dataset.feedbackItems.map((feedback) => (
                      <TableRow key={feedback.id}>
                        <TableCell>
                          <Badge variant="secondary">
                            {feedback.referenceId}
                          </Badge>
                        </TableCell>

                        <TableCell className="min-w-80">
                          {feedback.feedbackText}
                        </TableCell>

                        <TableCell>{feedback.source}</TableCell>
                        <TableCell>{feedback.userType}</TableCell>
                        <TableCell>{feedback.productArea}</TableCell>

                        <TableCell>
                          {feedback.feedbackDate.toISOString().slice(0, 10)}
                        </TableCell>

                        <TableCell>{feedback.rating ?? "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {/* <section className="mt-8">
                  <div className="mb-4">
                    <h2 className="text-xl font-semibold tracking-tight">
                      Synthesized themes
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                      AI-generated themes with verified source-feedback
                      citations.
                    </p>
                  </div>

                  <SynthesisResults themes={dataset.themes} />
                </section> */}
                {dataset.workflowRuns.length > 0 && (
                  <section className="mt-8">
                    <div className="mb-4">
                      <h2 className="text-xl font-semibold tracking-tight">
                        Workflow history
                      </h2>

                      <p className="mt-1 text-sm text-muted-foreground">
                        Technical audit trail for synthesis executions.
                      </p>
                    </div>

                    <div className="space-y-4">
                      {dataset.workflowRuns.map((workflowRun) => (
                        <Card key={workflowRun.id}>
                          <CardHeader>
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <CardTitle className="text-base">
                                {workflowRun.workflowType}
                              </CardTitle>

                              <Badge variant="outline">
                                {workflowRun.status}
                              </Badge>
                            </div>
                          </CardHeader>

                          <CardContent>
                            <div className="space-y-3">
                              {workflowRun.logs.map((log) => (
                                <div
                                  key={log.id}
                                  className="rounded-md border p-3"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <Badge variant="secondary">
                                      {log.step}
                                    </Badge>

                                    <span className="text-xs text-muted-foreground">
                                      {log.createdAt.toLocaleString("en-IN")}
                                    </span>
                                  </div>

                                  <p className="mt-2 text-sm">{log.message}</p>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}

type InformationCardProps = {
  title: string;
  value: string | number;
  icon: React.ComponentType<{
    className?: string;
  }>;
};

function InformationCard({ title, value, icon: Icon }: InformationCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex size-10 items-center justify-center rounded-lg bg-muted">
          <Icon className="size-5" />
        </div>

        <div>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}
