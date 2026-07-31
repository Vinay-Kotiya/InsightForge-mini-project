import {
  FileWarning,
  Layers3,
  MessageSquare,
  Shield,
  Workflow,
} from "lucide-react";

import { SectionHeading } from "@/components/landing/section-heading";

const problems = [
  {
    title: "Scattered feedback",
    description:
      "Support tickets, surveys, interviews, reviews, and internal notes create separate pools of evidence that are difficult to assess together.",
    icon: Layers3,
  },
  {
    title: "Manual synthesis",
    description:
      "Product teams spend significant time grouping similar comments, checking context, and deciding whether a pattern is genuinely recurring.",
    icon: Workflow,
  },
  {
    title: "Unverifiable AI summaries",
    description:
      "A plausible theme is not enough. Without traceable feedback references, reviewers cannot confirm whether a generated finding is supported.",
    icon: MessageSquare,
  },
  {
    title: "Missing human governance",
    description:
      "AI-generated findings become risky when teams lack explicit approval, rejection, rename, merge, and split controls.",
    icon: Shield,
  },
  {
    title: "Mutable reporting",
    description:
      "Reports that continue reading live records can silently change after publication, weakening confidence and auditability.",
    icon: FileWarning,
  },
];

export function ProblemSection() {
  return (
    <section id="problem" className="scroll-mt-24 py-20 sm:py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The problem"
          title="Product feedback is abundant. Reliable insight is not."
          description="The challenge is not collecting comments. It is producing findings that are structured, reviewable, traceable to evidence, and stable enough to use in product discussions."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {problems.map((problem, index) => {
            const Icon = problem.icon;

            return (
              <article
                key={problem.title}
                className="group relative overflow-hidden rounded-2xl border border-border/70 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg xl:min-h-72"
              >
                <span className="absolute right-4 top-3 font-mono text-xs text-muted-foreground/60">
                  0{index + 1}
                </span>
                <div className="flex size-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-8 text-lg font-semibold tracking-tight">{problem.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{problem.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
