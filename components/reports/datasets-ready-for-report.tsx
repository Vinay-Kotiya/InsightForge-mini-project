import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FilePlus2,
  MessageSquareText,
  Sparkles,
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
import { calculateDatasetReviewSummary } from "@/lib/dashboard/dashboard-utils";
import type { ReportsPageData } from "@/services/reports-list.service";

type DatasetsReadyForReportProps = {
  datasets: ReportsPageData["datasetsReadyForReport"];
};

export function DatasetsReadyForReport({
  datasets,
}: DatasetsReadyForReportProps) {
  if (datasets.length === 0) {
    return null;
  }

  return (
    <Card className="relative overflow-hidden border-emerald-200/80 bg-linear-to-br from-emerald-50/80 via-background to-background shadow-sm dark:border-emerald-900/80 dark:from-emerald-950/25">
      <div className="absolute right-0 top-0 size-48 translate-x-1/3 -translate-y-1/3 rounded-full bg-emerald-500/10 blur-3xl" />

      <CardHeader className="relative border-b border-emerald-200/60 dark:border-emerald-900/60">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
              <FilePlus2 className="size-5" />
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-lg">
                  Ready to create reports
                </CardTitle>

                <Badge className="rounded-full bg-emerald-600 text-white hover:bg-emerald-600">
                  {datasets.length} ready
                </Badge>
              </div>

              <CardDescription className="mt-1 max-w-2xl leading-6">
                These datasets have completed human review, contain approved
                themes, and do not yet have a final report.
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="relative space-y-3 p-4 sm:p-5">
        {datasets.map((dataset) => {
          const summary = calculateDatasetReviewSummary(dataset.themes);

          return (
            <article
              key={dataset.id}
              className="group flex flex-col gap-4 rounded-2xl border bg-background/90 p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md dark:hover:border-emerald-800 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="size-5" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-semibold">{dataset.name}</h3>

                    <Badge
                      variant="outline"
                      className="gap-1.5 rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                    >
                      <CheckCircle2 className="size-3.5" />
                      Review complete
                    </Badge>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="size-3.5" />
                      {summary.approved} approved{" "}
                      {summary.approved === 1 ? "theme" : "themes"}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <MessageSquareText className="size-3.5" />
                      100% reviewed
                    </span>
                  </div>
                </div>
              </div>

              <Button size="sm" className="shrink-0 shadow-sm">
                <Link href={`/datasets/${dataset.id}`} className="flex gap-1">
                  Create report
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </Button>
            </article>
          );
        })}
      </CardContent>
    </Card>
  );
}
