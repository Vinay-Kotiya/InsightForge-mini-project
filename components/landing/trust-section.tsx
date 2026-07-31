import {
  CheckCircle2,
  FileCheck2,
  Fingerprint,
  GitMerge,
  ShieldCheck,
  FlaskConical,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";

const trustPoints = [
  {
    title: "Verified citations",
    description: "References are checked against stored feedback records before findings enter review.",
    icon: Fingerprint,
  },
  {
    title: "Human-reviewed findings",
    description: "Only approved themes are eligible for inclusion in final reports.",
    icon: CheckCircle2,
  },
  {
    title: "Transactional merge and split",
    description: "Complex review operations preserve source history and evidence assignments.",
    icon: GitMerge,
  },
  {
    title: "Immutable report content",
    description: "Theme and citation snapshots remain independent from later changes to live records.",
    icon: FileCheck2,
  },
  {
    title: "Tested export behavior",
    description: "Integration tests verify citation completeness, escaping, snapshots, and report isolation.",
    icon: FlaskConical,
  },
];

export function TrustSection() {
  return (
    <section id="trust" className="scroll-mt-24 px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
      <div className="relative mx-auto w-full max-w-7xl overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950 px-5 py-12 text-slate-50 shadow-2xl shadow-slate-950/20 sm:px-8 sm:py-16 lg:px-12">
        <div className="absolute -right-20 -top-20 size-80 rounded-full bg-blue-500/15 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 size-72 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <Badge className="rounded-full border border-blue-400/20 bg-blue-400/10 text-blue-200 hover:bg-blue-400/10">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              Evidence and trust
            </Badge>

            <h2 className="mt-6 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Designed for traceability, not just plausible summaries.
            </h2>

            <p className="mt-5 text-sm leading-7 text-slate-300 sm:text-base">
              InsightForge keeps quantitative logic separate from generation, validates references, preserves review history, excludes rejected and archived findings from final reports, and exports copied snapshots instead of mutable live content.
            </p>

            <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">
                Reporting rule
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-200">
                A finalized report contains approved themes only. Its exported content does not query mutable live theme data after the snapshot has been created.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {trustPoints.map((point, index) => {
              const Icon = point.icon;

              return (
                <article
                  key={point.title}
                  className={[
                    "group rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/30 hover:bg-slate-900",
                    index === trustPoints.length - 1 ? "sm:col-span-2" : "",
                  ].join(" ")}
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-300 transition-transform group-hover:scale-105">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-semibold">{point.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-400">{point.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
