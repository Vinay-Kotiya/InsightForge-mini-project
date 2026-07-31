import {
  BarChart3,
  Braces,
  ClipboardCheck,
  FileJson,
  FileSpreadsheet,
  Fingerprint,
  GitMerge,
  History,
  Printer,
  SearchCheck,
} from "lucide-react";

import { SectionHeading } from "@/components/landing/section-heading";

const features = [
  {
    title: "Validated CSV ingestion",
    description: "Headers, required values, dates, ratings, row limits, and parser errors are checked before persistence.",
    icon: FileSpreadsheet,
  },
  {
    title: "Deterministic analytics",
    description: "Counts and distributions are calculated by application logic, keeping quantitative results independent from AI output.",
    icon: BarChart3,
  },
  {
    title: "Evidence-linked themes",
    description: "Every synthesized theme carries explicit references to the feedback records used to support it.",
    icon: Fingerprint,
  },
  {
    title: "Citation verification",
    description: "Generated reference identifiers are resolved against stored feedback before findings are accepted into the workflow.",
    icon: SearchCheck,
  },
  {
    title: "Historical comparison",
    description: "New findings can be compared with prior product themes to identify continuity or meaningful change.",
    icon: History,
  },
  {
    title: "Human review controls",
    description: "Reviewers can rename, approve, reject, merge, and split themes without giving AI final authority.",
    icon: GitMerge,
  },
  {
    title: "Review audit history",
    description: "Important human actions are retained so teams can understand how a finding reached its current state.",
    icon: ClipboardCheck,
  },
  {
    title: "Immutable report snapshots",
    description: "Final reports copy approved theme and citation values instead of depending on later changes to live records.",
    icon: Braces,
  },
  {
    title: "JSON and CSV exports",
    description: "Export report structure and citation evidence in formats suitable for analysis, integration, and archival use.",
    icon: FileJson,
  },
  {
    title: "Print-ready reports",
    description: "Report views use print-aware layouts so approved findings and evidence can be saved as readable PDFs.",
    icon: Printer,
  },
];

export function FeatureGrid() {
  return (
    <section id="features" className="scroll-mt-24 border-y bg-muted/15 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Core capabilities"
          title="Built for structured synthesis, accountable review, and stable reporting."
          description="InsightForge combines data validation, deterministic computation, AI assistance, evidence verification, and explicit human governance in one product workflow."
          align="center"
        />

        <div className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.title}
                className="group rounded-2xl border border-border/70 bg-background p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg sm:p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground transition-all duration-200 group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-lg font-semibold tracking-tight">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
