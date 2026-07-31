import Link from "next/link";
import { ArrowRight, FileCheck2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
      <div className="relative mx-auto w-full max-w-7xl overflow-hidden rounded-[2rem] border bg-card p-6 shadow-xl sm:p-10 lg:p-14">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-blue-400 to-cyan-400" />
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-24 left-1/4 size-72 rounded-full bg-cyan-400/8 blur-3xl" />

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Start with evidence
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Build reviewed product intelligence from your next feedback
              dataset.
            </h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground sm:text-base">
              Upload a structured CSV, generate evidence-linked findings,
              complete human review, and create an immutable synthesis report.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Button size="lg" className="h-12 shadow-sm">
              <Link href="/datasets/new" className="flex gap-1 items-center">
                <Upload className="size-4" aria-hidden="true" />
                Upload feedback
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="h-12 bg-background/80"
            >
              <Link href="/dashboard" className="flex gap-1 items-center">
                <FileCheck2 className="size-4" aria-hidden="true" />
                Explore dashboard
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
