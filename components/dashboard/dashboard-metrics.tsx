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
  const primaryMetrics = [
    {
      label: "Feedback records",
      value: metrics.feedbackCount,
      description: "Validated source records available for synthesis",
      icon: MessageSquareText,
      iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      accentClassName: "from-blue-500",
    },
    {
      label: "Pending review",
      value: metrics.pendingThemeCount,
      description: "Generated themes awaiting a human decision",
      icon: AlertTriangle,
      iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
      accentClassName: "from-amber-500",
    },
    {
      label: "Approved findings",
      value: metrics.approvedThemeCount,
      description: "Themes approved through the review workflow",
      icon: CheckCircle2,
      iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
      accentClassName: "from-emerald-500",
    },
    {
      label: "Final reports",
      value: metrics.finalReportCount,
      description: "Immutable reviewed synthesis snapshots",
      icon: FileCheck2,
      iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      accentClassName: "from-violet-500",
    },
  ];

  const secondaryMetrics = [
    {
      label: "Datasets",
      value: metrics.datasetCount,
      icon: Database,
    },
    {
      label: "Active themes",
      value: metrics.themeCount,
      icon: Sparkles,
    },
    {
      label: "Historical themes",
      value: metrics.historicalThemeCount,
      icon: History,
    },
  ];

  return (
    <section aria-label="Workspace metrics" className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {primaryMetrics.map((item) => {
          const Icon = item.icon;

          return (
            <Card
              key={item.label}
              className="group relative overflow-hidden border-border/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md"
            >
              <div
                className={[
                  "absolute inset-x-0 top-0 h-0.5 bg-linear-to-r to-transparent",
                  item.accentClassName,
                ].join(" ")}
              />

              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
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
      </div>

      <div className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3">
        {secondaryMetrics.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="group flex items-center justify-between gap-4 bg-card p-4 transition-colors hover:bg-primary/5 sm:p-5"
            >
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {item.label}
                </p>

                <p className="mt-1 text-xl font-semibold tracking-tight">
                  {item.value.toLocaleString("en-IN")}
                </p>
              </div>

              <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-all duration-200 group-hover:bg-primary/10 group-hover:text-primary">
                <Icon className="size-4" />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
