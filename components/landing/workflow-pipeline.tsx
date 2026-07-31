import {
  ArrowDown,
  BarChart3,
  BrainCircuit,
  Download,
  FileCheck2,
  FileSpreadsheet,
  SearchCheck,
  UserCheck,
} from "lucide-react";

import { SectionHeading } from "@/components/landing/section-heading";

const pipeline = [
  { label: "Raw CSV", icon: FileSpreadsheet },
  { label: "Validation", icon: SearchCheck },
  { label: "Metrics", icon: BarChart3 },
  { label: "AI synthesis", icon: BrainCircuit },
  { label: "Citation verification", icon: SearchCheck },
  { label: "Human review", icon: UserCheck },
  { label: "Final report", icon: FileCheck2 },
  { label: "Export", icon: Download },
];

export function WorkflowPipeline() {
  return (
    <section className="border-y bg-muted/15 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="System pipeline"
          title="A clear chain of responsibility from source record to export."
          description="The workflow keeps every transformation explicit so teams can see where data is validated, where AI contributes, where evidence is checked, and where humans take control."
          align="center"
        />

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
          {pipeline.map((stage, index) => {
            const Icon = stage.icon;

            return (
              <div key={`${stage.label}-${index}`} className="relative">
                <article className="group flex h-full min-h-36 flex-col items-center justify-center rounded-2xl border border-border/70 bg-background p-4 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-md">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform group-hover:scale-105">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-sm font-semibold">{stage.label}</p>
                  <p className="mt-1 font-mono text-[9px] text-muted-foreground">
                    STEP {String(index + 1).padStart(2, "0")}
                  </p>
                </article>

                {index < pipeline.length - 1 ? (
                  <ArrowDown
                    className="mx-auto my-1 size-4 text-muted-foreground lg:hidden"
                    aria-hidden="true"
                  />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
