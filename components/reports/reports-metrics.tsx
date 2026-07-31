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
      description: "Immutable reviewed reports",
      icon: FileCheck2,
      iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Reported feedback",
      value: metrics.totalReportedFeedback,
      description: "Feedback records represented",
      icon: MessageSquareText,
      iconClassName: "bg-cyan-500/10 text-cyan-600 dark:text-cyan-400",
    },
    {
      label: "Approved findings",
      value: metrics.totalApprovedReportThemes,
      description: "Human-approved report themes",
      icon: Sparkles,
      iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      label: "Ready to publish",
      value: metrics.readyDatasetCount,
      description: "Reviewed datasets without reports",
      icon: Database,
      iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
  ];

  return (
    <section
      aria-label="Report metrics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.label}
            className="group relative overflow-hidden border-border/70 bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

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
