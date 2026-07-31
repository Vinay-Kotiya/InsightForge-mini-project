import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  SearchCheck,
} from "lucide-react";

import { SectionHeading } from "@/components/landing/section-heading";

const layers = [
  {
    title: "Structured ingestion",
    description:
      "Upload a predictable CSV schema and validate required fields before persistence.",
    icon: FileSpreadsheet,
  },
  {
    title: "Deterministic analytics",
    description:
      "Calculate counts and distributions in application logic rather than delegating them to AI.",
    icon: BarChart3,
  },
  {
    title: "AI-assisted synthesis",
    description:
      "Generate structured themes, summaries, recurring problems, and proposed problem statements.",
    icon: BrainCircuit,
  },
  {
    title: "Citation verification",
    description:
      "Confirm every proposed reference maps to a feedback record stored in the dataset.",
    icon: SearchCheck,
  },
  {
    title: "Human review",
    description:
      "Rename, approve, reject, merge, or split findings while preserving an audit trail.",
    icon: CheckCircle2,
  },
  {
    title: "Immutable reporting",
    description:
      "Capture approved themes and evidence as snapshots that remain stable after publication.",
    icon: FileCheck2,
  },
];

export function SolutionWorkflow() {
  return (
    <section
      id="workflow"
      className="scroll-mt-24 border-y bg-muted/15 py-20 sm:py-24 lg:py-32"
    >
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The solution"
          title="One evidence-first workflow from raw feedback to final report."
          description="InsightForge separates deterministic computation, generative assistance, citation verification, and human judgment so every stage has a clear responsibility."
          align="center"
        />

        <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-6">
          {layers.map((layer, index) => {
            const Icon = layer.icon;

            return (
              <div key={layer.title} className="relative">
                <article className="group h-full rounded-2xl border border-border/70 bg-background p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/25 hover:shadow-md">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-6 font-semibold">{layer.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {layer.description}
                  </p>
                </article>

                {index < layers.length - 1 ? (
                  <ArrowRight
                    className="absolute -right-3 top-1/2 z-10 hidden size-5 -translate-y-1/2 rounded-full bg-background p-1 text-muted-foreground xl:block"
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
