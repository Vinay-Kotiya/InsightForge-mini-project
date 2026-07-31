import type { Metadata } from "next";

import { FileSpreadsheet, ShieldCheck, Sparkles } from "lucide-react";

import { CsvUploadForm } from "@/components/datasets/csv-upload-form";

export const metadata: Metadata = {
  title: "Upload Dataset",
  description:
    "Upload, validate, and save product feedback before running AI-assisted synthesis.",
};

export default function NewDatasetPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-5">
        <div className="relative overflow-hidden rounded-3xl border bg-card shadow-sm">
          <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-primary via-blue-400 to-cyan-400" />

          <div className="relative p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl">
                <div className="flex size-12 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary shadow-sm">
                  <FileSpreadsheet className="size-6" />
                </div>

                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  New feedback collection
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Upload feedback dataset
                </h1>

                <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
                  Import a structured CSV, validate every record, and review
                  normalized feedback before it is stored or sent to the
                  synthesis workflow.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:w-[360px] lg:grid-cols-1">
                <HeaderFeature
                  icon={ShieldCheck}
                  title="Validated before saving"
                  description="Invalid rows are identified before persistence."
                />

                <HeaderFeature
                  icon={Sparkles}
                  title="Ready for AI synthesis"
                  description="Only verified feedback enters the review workflow."
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <CsvUploadForm />
    </div>
  );
}

type HeaderFeatureProps = {
  icon: React.ComponentType<{
    className?: string;
  }>;
  title: string;
  description: string;
};

function HeaderFeature({ icon: Icon, title, description }: HeaderFeatureProps) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border bg-background/70 p-4">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Icon className="size-4" />
      </div>

      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}
