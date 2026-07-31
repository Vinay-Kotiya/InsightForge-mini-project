import Link from "next/link";
import {
  ArrowUpRight,
  Database,
  FileCheck2,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DashboardData } from "@/services/dashboard.service";

type DashboardHeaderProps = {
  metrics: DashboardData["metrics"];
};

export function DashboardHeader({ metrics }: DashboardHeaderProps) {
  return (
    <header className="relative overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-blue-400 to-cyan-400" />

      <div className="absolute right-0 top-0 hidden size-80 translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/8 blur-3xl lg:block" />

      <div className="absolute bottom-0 left-1/3 hidden size-52 translate-y-1/2 rounded-full bg-cyan-400/5 blur-3xl lg:block" />

      <div className="relative flex flex-col gap-7 p-6 sm:p-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="gap-1.5 rounded-full border-primary/20 bg-primary/5 text-primary"
            >
              <ShieldCheck className="size-3.5" />
              Human-reviewed intelligence
            </Badge>

            <Badge variant="secondary" className="rounded-full">
              {metrics.datasetCount}{" "}
              {metrics.datasetCount === 1 ? "dataset" : "datasets"}
            </Badge>
          </div>

          <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            InsightForge workspace
          </p>

          <h1 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Feedback intelligence dashboard
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Monitor feedback ingestion, AI-assisted synthesis, human review
            progress, and immutable report creation from one evidence-focused
            workspace.
          </p>

          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Database className="size-4 text-primary" />
              {metrics.feedbackCount.toLocaleString("en-IN")} feedback records
            </span>

            <span className="flex items-center gap-1.5">
              <Sparkles className="size-4 text-primary" />
              {metrics.pendingThemeCount.toLocaleString("en-IN")} pending
              reviews
            </span>

            <span className="flex items-center gap-1.5">
              <FileCheck2 className="size-4 text-primary" />
              {metrics.finalReportCount.toLocaleString("en-IN")} final reports
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <Button variant="outline" className="bg-background/80">
            <Link href="/reports" className="flex gap-1 items-center">
              <FileCheck2 className="size-4" />
              View reports
            </Link>
          </Button>

          <Button className="shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <Link href="/datasets/new" className="flex gap-1 items-center">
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
