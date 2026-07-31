import {
  BrainCircuit,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/landing/section-heading";

const steps = [
  {
    number: "01",
    title: "Upload",
    description:
      "Upload product feedback in CSV format using feedback_text, source, user_type, product_area, date, and an optional rating column.",
    icon: FileSpreadsheet,
    detail: "Structured CSV input",
  },
  {
    number: "02",
    title: "Validate",
    description:
      "Preview normalized records and resolve parser, schema, date, rating, or row-level errors before the dataset is saved.",
    icon: ShieldCheck,
    detail: "Headers and rows checked",
  },
  {
    number: "03",
    title: "Synthesize",
    description:
      "Generate themes, summaries, recurring problems, proposed problem statements, and historical comparisons from validated feedback.",
    icon: BrainCircuit,
    detail: "AI-assisted structure",
  },
  {
    number: "04",
    title: "Verify",
    description:
      "Check that every generated citation maps to a real feedback record before the finding enters the review queue.",
    icon: SearchCheck,
    detail: "References resolved",
  },
  {
    number: "05",
    title: "Review",
    description:
      "Inspect evidence, rename findings, approve or reject them, and merge or split themes while retaining audit history.",
    icon: CheckCircle2,
    detail: "Human judgment preserved",
  },
  {
    number: "06",
    title: "Report",
    description:
      "Create final reports from approved findings only and export immutable evidence snapshots as JSON, CSV, or printable PDF.",
    icon: FileCheck2,
    detail: "Stable report snapshot",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 sm:py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How it works"
          title="A reviewable path from upload to evidence-backed report."
          description="Each stage narrows uncertainty: the input is validated, AI output is verified, reviewers control the findings, and final reports preserve exactly what was approved."
        />

        <div className="mt-14 space-y-4">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.title}
                className="group grid gap-5 rounded-2xl border border-border/70 bg-card p-5 transition-all duration-300 hover:border-primary/20 hover:shadow-md sm:p-6 lg:grid-cols-[90px_220px_minmax(0,1fr)_220px] lg:items-center"
              >
                <div className="font-mono text-2xl font-semibold text-primary/70">{step.number}</div>

                <div className="flex items-center gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary transition-transform duration-200 group-hover:scale-105">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                </div>

                <p className="text-sm leading-7 text-muted-foreground">{step.description}</p>

                <Badge variant="outline" className="w-fit rounded-full bg-background px-3">
                  {step.detail}
                </Badge>

              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
