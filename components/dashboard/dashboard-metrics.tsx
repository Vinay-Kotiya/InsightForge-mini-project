import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileCheck2,
  History,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { DashboardData } from "@/services/dashboard.service";

type DashboardMetricsProps = {
  metrics: DashboardData["metrics"];
};

export function DashboardMetrics({ metrics }: DashboardMetricsProps) {
  const items = [
    {
      label: "Datasets",
      value: metrics.datasetCount,
      description: "Uploaded feedback collections",
      icon: Database,
    },
    {
      label: "Feedback records",
      value: metrics.feedbackCount,
      description: "Rows available for synthesis",
      icon: MessageSquareText,
    },
    {
      label: "Active themes",
      value: metrics.themeCount,
      description: "Non-archived synthesized themes",
      icon: Sparkles,
    },
    {
      label: "Pending review",
      value: metrics.pendingThemeCount,
      description: "Themes awaiting a decision",
      icon: AlertTriangle,
    },
    {
      label: "Approved",
      value: metrics.approvedThemeCount,
      description: "Human-approved themes",
      icon: CheckCircle2,
    },
    {
      label: "Final reports",
      value: metrics.finalReportCount,
      description: "Immutable reviewed reports",
      icon: FileCheck2,
    },
    {
      label: "Historical themes",
      value: metrics.historicalThemeCount,
      description: "Themes used for comparison",
      icon: History,
    },
  ];

  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card key={item.label}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </p>

                  <p className="mt-2 text-3xl font-semibold tracking-tight">
                    {item.value.toLocaleString("en-IN")}
                  </p>
                </div>

                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                  <Icon className="size-5 text-muted-foreground" />
                </div>
              </div>

              <p className="mt-3 text-xs leading-5 text-muted-foreground">
                {item.description}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}
