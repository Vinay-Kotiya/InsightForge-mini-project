import {
  BrainCircuit,
  Check,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SectionHeading } from "@/components/landing/section-heading";

const aiResponsibilities = [
  "Group related feedback",
  "Propose theme names",
  "Summarize feedback patterns",
  "Identify recurring problems",
  "Draft problem statements",
  "Compare themes with historical context",
  "Propose supporting references",
];

const governedResponsibilities = [
  "Calculate deterministic metrics",
  "Validate structured AI output",
  "Verify citations against stored feedback",
  "Inspect supporting evidence",
  "Rename findings",
  "Approve or reject themes",
  "Merge or split themes",
  "Create final reports",
];

export function ResponsibilitySection() {
  return (
    <section className="py-20 sm:py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Governed AI"
          title="AI assists. Humans decide."
          description="The system uses AI where synthesis benefits from language understanding, while deterministic code and human reviewers retain responsibility for validation, evidence, approval, and reporting."
          align="center"
        />

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          <article className="relative overflow-hidden rounded-3xl border border-violet-200/70 bg-violet-50/50 p-6 dark:border-violet-900/70 dark:bg-violet-950/20 sm:p-8">
            <div className="absolute right-0 top-0 size-48 translate-x-1/3 -translate-y-1/3 rounded-full bg-violet-500/10 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400">
                  <BrainCircuit className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <Badge variant="outline" className="rounded-full border-violet-200 bg-background/70 text-violet-700 dark:border-violet-900 dark:text-violet-300">
                    AI-assisted
                  </Badge>
                  <h3 className="mt-2 text-xl font-semibold">Synthesis responsibilities</h3>
                </div>
              </div>

              <ul className="mt-7 space-y-3">
                {aiResponsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-6">
                    <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-400">
                      <Sparkles className="size-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="relative overflow-hidden rounded-3xl border border-blue-200/70 bg-blue-50/50 p-6 dark:border-blue-900/70 dark:bg-blue-950/20 sm:p-8">
            <div className="absolute right-0 top-0 size-48 translate-x-1/3 -translate-y-1/3 rounded-full bg-blue-500/10 blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <Badge variant="outline" className="rounded-full border-blue-200 bg-background/70 text-blue-700 dark:border-blue-900 dark:text-blue-300">
                    Application + human control
                  </Badge>
                  <h3 className="mt-2 text-xl font-semibold">Decision responsibilities</h3>
                </div>
              </div>

              <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                {governedResponsibilities.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-6">
                    <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        <div className="mt-5 grid gap-4 rounded-2xl border bg-muted/20 p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:p-6">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CheckCircle2 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <p className="font-semibold">Product judgment remains a human responsibility.</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">
              InsightForge does not automatically prioritize roadmap decisions or approve generated findings. It structures evidence and review so teams can make those decisions with clearer context.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
