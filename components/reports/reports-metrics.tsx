import {
  Database,
  FileCheck2,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { ReportsPageData } from "@/services/reports-list.service";

type ReportsMetricsProps = {
  metrics: ReportsPageData["metrics"];
};

export function ReportsMetrics({ metrics }: ReportsMetricsProps) {
  const items = [
    {
      label: "Final reports",
      value: metrics.reportCount,
      icon: FileCheck2,
    },
    {
      label: "Reported feedback",
      value: metrics.totalReportedFeedback,
      icon: MessageSquareText,
    },
    {
      label: "Approved findings",
      value: metrics.totalApprovedReportThemes,
      icon: Sparkles,
    },
    {
      label: "Ready to publish",
      value: metrics.readyDatasetCount,
      icon: Database,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card key={item.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{item.label}</p>

                <Icon className="size-4 text-muted-foreground" />
              </div>

              <p className="mt-3 text-3xl font-semibold tracking-tight">
                {item.value.toLocaleString("en-IN")}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
