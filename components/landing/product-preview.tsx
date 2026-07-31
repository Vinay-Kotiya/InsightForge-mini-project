import {
  CheckCircle2,
  CircleDashed,
  FileCheck2,
  FileSpreadsheet,
  MessageSquareQuote,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Image from "next/image";

export function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-2xl lg:max-w-none">
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-primary/8 blur-3xl" />

      <div className="overflow-hidden rounded-[1.75rem] border border-border/70 bg-card shadow-2xl shadow-primary/10">
        <div className="flex items-center justify-between border-b bg-muted/20 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-red-400/80" />
            <span className="size-2.5 rounded-full bg-amber-400/80" />
            <span className="size-2.5 rounded-full bg-emerald-400/80" />
          </div>

          <div className="rounded-md border bg-background px-2.5 py-1 font-mono text-[10px] text-muted-foreground">
            insightforge / review
          </div>

          <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
        </div>

        <div className="grid min-h-140 bg-muted/10 md:grid-cols-[170px_minmax(0,1fr)]">
          <aside className="hidden border-r bg-background/70 p-4 md:block">
            <div className="flex items-center gap-2 px-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary/20 text-primary-foreground">
                {/* <Sparkles className="size-4" aria-hidden="true" /> */}
                <Image
                  src="/brand/tab-logo.png"
                  alt="InsightForge"
                  width={50}
                  height={50}
                  priority
                  className="size-7 w-auto"
                />
              </span>
              <div>
                <p className="text-xs font-semibold">InsightForge</p>
                <p className="text-[9px] text-muted-foreground">Workspace</p>
              </div>
            </div>

            <div className="mt-6 space-y-1 text-xs">
              {["Dashboard", "Datasets", "Review queue", "Reports"].map(
                (item, index) => (
                  <div
                    key={item}
                    className={[
                      "rounded-lg px-2.5 py-2",
                      index === 2
                        ? "bg-primary/10 font-medium text-primary"
                        : "text-muted-foreground",
                    ].join(" ")}
                  >
                    {item}
                  </div>
                ),
              )}
            </div>
          </aside>

          <div className="min-w-0 p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    variant="outline"
                    className="rounded-full bg-background"
                  >
                    <FileSpreadsheet className="size-3.5" aria-hidden="true" />
                    Q3 product feedback
                  </Badge>
                  <Badge className="rounded-full bg-amber-500 text-white hover:bg-amber-500">
                    <CircleDashed className="size-3.5" aria-hidden="true" />
                    Review in progress
                  </Badge>
                </div>

                <h3 className="mt-3 text-xl font-semibold tracking-tight sm:text-2xl">
                  Checkout and onboarding feedback
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  128 validated feedback records across 5 sources
                </p>
              </div>

              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <MessageSquareText className="size-5" aria-hidden="true" />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                ["Feedback", "128"],
                ["Themes", "7"],
                ["Approved", "5"],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl border bg-background p-3"
                >
                  <p className="text-[10px] text-muted-foreground">{label}</p>
                  <p className="mt-1 text-lg font-semibold">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-xl border bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium">Human review progress</p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    5 approved · 1 pending · 1 rejected
                  </p>
                </div>
                <span className="text-sm font-semibold">86%</span>
              </div>
              <Progress value={86} className="mt-3 h-1.5" />
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-2xl border border-primary/20 bg-background p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="secondary" className="rounded-full">
                        Recurring pattern
                      </Badge>
                      <Badge
                        variant="outline"
                        className="rounded-full border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
                      >
                        <CheckCircle2 className="size-3.5" aria-hidden="true" />
                        Approved
                      </Badge>
                    </div>

                    <p className="mt-3 text-sm font-semibold">
                      Checkout recovery lacks clear guidance
                    </p>
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-muted-foreground">
                      Customers are unsure whether failed payments can be
                      retried safely or whether their order was created.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
                  <Badge
                    variant="outline"
                    className="rounded-full font-mono text-[9px]"
                  >
                    <MessageSquareQuote className="size-3" aria-hidden="true" />
                    14 verified citations
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    References map to stored feedback records
                  </span>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border bg-background p-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Historical comparison
                  </p>
                  <p className="mt-2 text-xs leading-5">
                    Related to a prior checkout reliability theme, with broader
                    evidence this cycle.
                  </p>
                </div>

                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                    <FileCheck2 className="size-4" aria-hidden="true" />
                    <p className="text-xs font-semibold">Report ready</p>
                  </div>
                  <p className="mt-2 text-[10px] leading-5 text-emerald-700/80 dark:text-emerald-300/80">
                    Approved findings can be captured as immutable snapshots.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="motion-safe:animate-pulse absolute -bottom-5 -left-4 hidden rounded-2xl border bg-background/95 p-3 shadow-lg backdrop-blur sm:block">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
            <ShieldCheck className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold">Citation verified</p>
            <p className="text-[10px] text-muted-foreground">
              Reference FB-104 exists
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
