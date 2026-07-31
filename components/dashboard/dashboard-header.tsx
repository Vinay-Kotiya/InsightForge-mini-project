import Link from "next/link";
import { FileText, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function DashboardHeader() {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-sm font-medium text-primary">
          InsightForge workspace
        </p>

        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Feedback intelligence dashboard
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Monitor feedback datasets, synthesis results, human review progress,
          and finalized reports.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline">
          <Link href="/reports" className="flex gap-1">
            <FileText className="size-4" />
            View reports
          </Link>
        </Button>

        <Button>
          <Link href="/datasets/new" className="flex gap-1">
            <Plus className="size-4" />
            Upload CSV
          </Link>
        </Button>
      </div>
    </div>
  );
}
