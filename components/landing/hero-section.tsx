import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  SearchCheck,
  ShieldCheck,
  Upload,
} from "lucide-react";

import { ProductPreview } from "@/components/landing/product-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const trustItems = [
  { label: "Deterministic analytics", icon: BarChart3 },
  { label: "Verified citations", icon: SearchCheck },
  { label: "Human-reviewed themes", icon: CheckCircle2 },
  { label: "Immutable reports", icon: FileCheck2 },
];

export function HeroSection() {
  return (
    <section
      id="product"
      className="relative scroll-mt-24 overflow-hidden border-b"
    >
      <div className="absolute inset-0 -z-20 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:48px_48px] opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_92%)]" />
      <div className="absolute left-1/2 top-0 -z-10 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />

      <div className="mx-auto grid w-full max-w-[1600px] gap-14 px-4 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20 lg:grid-cols-[minmax(0,0.9fr)_minmax(560px,1.1fr)] lg:items-center lg:px-8 lg:pb-28 lg:pt-24">
        <div className="max-w-3xl">
          <Badge
            variant="outline"
            className="gap-2 rounded-full border-primary/20 bg-primary/5 px-3 py-1.5 text-primary"
          >
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Evidence-backed product feedback intelligence
          </Badge>

          <h1 className="mt-7 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl lg:text-6xl xl:text-7xl">
            Turn scattered customer feedback into reviewed product intelligence.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            InsightForge validates structured feedback, generates
            evidence-linked themes, preserves human review, and creates
            immutable reports your product team can trust.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button
              size="lg"
              className="h-12 px-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <Link href="/datasets/new" className="flex gap-1 items-center">
                <Upload className="size-4" aria-hidden="true" />
                Upload feedback
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>

            <Button
              size="lg"
              variant="outline"
              className="h-12 bg-background/80 px-6"
            >
              <Link href="/dashboard">Open dashboard</Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {trustItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex items-center gap-2 text-sm text-muted-foreground"
                >
                  <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-3.5" aria-hidden="true" />
                  </span>
                  {item.label}
                </div>
              );
            })}
          </div>
        </div>

        <ProductPreview />
      </div>
    </section>
  );
}
