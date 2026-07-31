import Link from "next/link";
import { ArrowRight, CheckCircle2, FilePlus2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    <Card className="border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FilePlus2 className="size-5 text-emerald-700 dark:text-emerald-300" />
          Ready to create reports
        </CardTitle>

        <p className="text-sm text-muted-foreground">
          These datasets have completed review, contain approved themes, and do
          not yet have a final report.
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {datasets.map((dataset) => {
          const summary = calculateDatasetReviewSummary(dataset.themes);

          return (
            <div
              key={dataset.id}
              className="flex flex-col gap-3 rounded-xl border bg-background p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{dataset.name}</p>

                  <Badge className="bg-emerald-600 text-white">
                    <CheckCircle2 className="size-3.5" />
                    Review complete
                  </Badge>
                </div>

                <p className="mt-1 text-sm text-muted-foreground">
                  {summary.approved} approved{" "}
                  {summary.approved === 1 ? "theme" : "themes"}
                </p>
              </div>

              <Button size="sm">
                <Link href={`/datasets/${dataset.id}`}>
                  Create report
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
