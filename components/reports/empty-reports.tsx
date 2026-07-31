import Link from "next/link";
import { ArrowRight, FileSearch, ShieldCheck, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyReports() {
  return (
    <div className="relative flex min-h-[420px] overflow-hidden rounded-3xl border border-dashed bg-muted/10 px-6 py-12 text-center">
      <div className="absolute left-1/2 top-0 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/8 blur-3xl" />

      <div className="relative m-auto flex max-w-lg flex-col items-center">
        <div className="relative">
          <div className="absolute inset-0 rounded-3xl bg-primary/20 blur-xl" />

          <div className="relative flex size-16 items-center justify-center rounded-3xl border bg-background text-primary shadow-sm">
            <FileSearch className="size-7" />
          </div>
        </div>

        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          Report library
        </p>

        <h2 className="mt-2 text-2xl font-semibold tracking-tight">
          No reviewed reports yet
        </h2>

        <p className="mt-3 max-w-md text-sm leading-7 text-muted-foreground">
          Upload feedback, run AI synthesis, complete human review, and approve
          at least one theme before creating an immutable final report.
        </p>

        <div className="mt-5 flex items-center gap-2 rounded-xl border bg-background/80 px-4 py-3 text-xs text-muted-foreground shadow-sm">
          <ShieldCheck className="size-4 text-primary" />
          Reports can only be created from completed human review.
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Button variant="outline">
            <Link href="/datasets">
              View datasets
              <ArrowRight className="size-4" />
            </Link>
          </Button>

          <Button className="shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
            <Link href="/datasets/new">
              <Upload className="size-4" />
              Upload CSV
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
