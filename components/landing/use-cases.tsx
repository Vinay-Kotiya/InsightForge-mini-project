import {
  Building2,
  FlaskConical,
  Headphones,
  Search,
  UserCog,
} from "lucide-react";

import { SectionHeading } from "@/components/landing/section-heading";

const useCases = [
  {
    title: "Product managers",
    description: "Review recurring customer pain points with supporting evidence before planning product responses.",
    icon: UserCog,
  },
  {
    title: "Product researchers",
    description: "Consolidate qualitative interview feedback into themes without losing the source comments behind them.",
    icon: FlaskConical,
  },
  {
    title: "Support teams",
    description: "Surface repeated issues across support channels and make recurring patterns visible to product stakeholders.",
    icon: Headphones,
  },
  {
    title: "Early-stage founders",
    description: "Organize growing customer feedback into reviewed findings before intuition becomes the only prioritization input.",
    icon: Building2,
  },
  {
    title: "Product operations",
    description: "Maintain review history, evidence traceability, and stable report snapshots across feedback cycles.",
    icon: Search,
  },
];

export function UseCases() {
  return (
    <section className="py-20 sm:py-24 lg:py-32">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Ideal use cases"
          title="For teams that need synthesis without losing product judgment."
          description="InsightForge is designed for feedback-heavy workflows where reviewers need both a structured summary and a direct path back to the evidence."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {useCases.map((useCase) => {
            const Icon = useCase.icon;

            return (
              <article
                key={useCase.title}
                className="group rounded-2xl border border-border/70 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/20 hover:shadow-lg"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-semibold">{useCase.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{useCase.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
