"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CircleDashed,
  GitMerge,
  Layers3,
  ListChecks,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";

import { ArchivedThemes } from "@/components/review/archived-themes";
import { MergeThemesDialog } from "@/components/review/merge-themes-dialog";
import { ReviewableThemeCard } from "@/components/review/reviewable-theme-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { ReviewTheme } from "@/lib/review/types";

type SynthesisResultsProps = {
  datasetId: string;
  themes: ReviewTheme[];
};

export function SynthesisResults({ datasetId, themes }: SynthesisResultsProps) {
  const [selectedThemeIds, setSelectedThemeIds] = useState<string[]>([]);

  const [mergeDialogOpen, setMergeDialogOpen] = useState(false);

  const activeThemes = useMemo(
    () => themes.filter((theme) => theme.status !== "ARCHIVED"),
    [themes],
  );

  const archivedThemes = useMemo(
    () => themes.filter((theme) => theme.status === "ARCHIVED"),
    [themes],
  );

  const selectedThemes = useMemo(
    () => activeThemes.filter((theme) => selectedThemeIds.includes(theme.id)),
    [activeThemes, selectedThemeIds],
  );

  const statusCounts = useMemo(
    () => ({
      generated: activeThemes.filter((theme) => theme.status === "GENERATED")
        .length,

      approved: activeThemes.filter((theme) => theme.status === "APPROVED")
        .length,

      rejected: activeThemes.filter((theme) => theme.status === "REJECTED")
        .length,
    }),
    [activeThemes],
  );

  const allThemesSelected =
    activeThemes.length > 0 && selectedThemeIds.length === activeThemes.length;

  function toggleThemeSelection(themeId: string) {
    setSelectedThemeIds((current) =>
      current.includes(themeId)
        ? current.filter((id) => id !== themeId)
        : [...current, themeId],
    );
  }

  function toggleAllThemes() {
    setSelectedThemeIds(
      allThemesSelected ? [] : activeThemes.map((theme) => theme.id),
    );
  }

  function clearSelection() {
    setSelectedThemeIds([]);
  }

  function handleMergeCompleted() {
    clearSelection();
    setMergeDialogOpen(false);
  }

  if (activeThemes.length === 0 && archivedThemes.length === 0) {
    return <EmptySynthesisState />;
  }

  return (
    <section className="space-y-6">
      <Card className="overflow-hidden border-border/70 shadow-sm">
        <CardContent className="p-0">
          <div className="flex flex-col gap-5 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-primary/15 bg-primary/10 text-primary">
                <Layers3 className="size-5" />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
                    Theme review queue
                  </h2>

                  <Badge
                    variant="outline"
                    className="rounded-full bg-background"
                  >
                    {activeThemes.length} active
                  </Badge>
                </div>

                <p className="mt-1 max-w-2xl text-sm leading-6 text-muted-foreground">
                  Review each AI-generated finding, validate its evidence, or
                  select related themes to merge.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:flex">
              <StatusMetric
                label="Pending"
                value={statusCounts.generated}
                icon={CircleDashed}
                className="text-amber-600"
              />

              <StatusMetric
                label="Approved"
                value={statusCounts.approved}
                icon={Check}
                className="text-emerald-600"
              />

              <StatusMetric
                label="Rejected"
                value={statusCounts.rejected}
                icon={XCircle}
                className="text-red-600"
              />
            </div>
          </div>

          {activeThemes.length > 1 && (
            <div className="flex flex-col gap-3 border-t bg-muted/20 px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-xs leading-5 text-muted-foreground">
                Select two or more related themes to combine their evidence into
                a new reviewable theme.
              </p>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={toggleAllThemes}
                className="w-fit"
              >
                <ListChecks className="size-4" />

                {allThemesSelected ? "Clear all" : "Select all"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedThemeIds.length > 0 && (
        <div className="sticky top-20 z-20">
          <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-background/95 p-3 shadow-lg backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <GitMerge className="size-4" />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {selectedThemeIds.length}{" "}
                  {selectedThemeIds.length === 1
                    ? "theme selected"
                    : "themes selected"}
                </p>

                <p className="truncate text-xs text-muted-foreground">
                  {selectedThemeIds.length < 2
                    ? "Select one more theme to enable merging."
                    : "The selected themes can now be merged."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearSelection}
              >
                <X className="size-4" />
                Clear
              </Button>

              <Button
                type="button"
                size="sm"
                disabled={selectedThemeIds.length < 2}
                onClick={() => setMergeDialogOpen(true)}
                className="shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <GitMerge className="size-4" />
                Merge themes
              </Button>
            </div>
          </div>
        </div>
      )}

      {activeThemes.length > 0 ? (
        <div className="space-y-5">
          {activeThemes.map((theme, index) => (
            <ReviewableThemeCard
              key={theme.id}
              theme={theme}
              index={index + 1}
              selected={selectedThemeIds.includes(theme.id)}
              onSelectionChange={() => toggleThemeSelection(theme.id)}
            />
          ))}
        </div>
      ) : (
        <Card className="border-dashed">
          <CardContent className="flex min-h-52 flex-col items-center justify-center p-6 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
              <Check className="size-5" />
            </div>

            <h3 className="mt-4 font-semibold">No active themes</h3>

            <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              All themes have been archived. Review the archived history below.
            </p>
          </CardContent>
        </Card>
      )}

      <ArchivedThemes themes={archivedThemes} />

      <MergeThemesDialog
        datasetId={datasetId}
        themes={selectedThemes}
        open={mergeDialogOpen}
        onOpenChange={setMergeDialogOpen}
        onCompleted={handleMergeCompleted}
      />
    </section>
  );
}

type StatusMetricProps = {
  label: string;
  value: number;
  icon: React.ComponentType<{
    className?: string;
  }>;
  className: string;
};

function StatusMetric({
  label,
  value,
  icon: Icon,
  className,
}: StatusMetricProps) {
  return (
    <div className="min-w-24 rounded-xl border bg-background px-3 py-2.5">
      <div className="flex items-center gap-1.5">
        <Icon className={`size-3.5 ${className}`} />

        <span className="text-[11px] font-medium text-muted-foreground">
          {label}
        </span>
      </div>

      <p className="mt-1 text-lg font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function EmptySynthesisState() {
  return (
    <Card className="overflow-hidden border-dashed">
      <CardContent className="flex min-h-72 flex-col items-center justify-center p-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl border bg-primary/10 text-primary shadow-sm">
          <Sparkles className="size-6" />
        </div>

        <h3 className="mt-5 text-lg font-semibold">
          No synthesized themes yet
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
          Run the synthesis workflow to generate evidence-linked themes for
          human review.
        </p>
      </CardContent>
    </Card>
  );
}

// "use client";

// import { useMemo, useState } from "react";
// import { GitMerge, X } from "lucide-react";

// import { MergeThemesDialog } from "@/components/review/merge-themes-dialog";
// import { ReviewableThemeCard } from "@/components/review/reviewable-theme-card";
// import { ArchivedThemes } from "@/components/review/archived-themes";
// import { Button } from "@/components/ui/button";
// import type { ReviewTheme } from "@/lib/review/types";
// // import { MergeThemesDialog } from "../review/merge-themes-dialog";

// type SynthesisResultsProps = {
//   datasetId: string;
//   themes: ReviewTheme[];
// };

// export function SynthesisResults({ datasetId, themes }: SynthesisResultsProps) {
//   const [selectedThemeIds, setSelectedThemeIds] = useState<string[]>([]);

//   const [mergeDialogOpen, setMergeDialogOpen] = useState(false);

//   const activeThemes = useMemo(
//     () => themes.filter((theme) => theme.status !== "ARCHIVED"),
//     [themes],
//   );

//   const archivedThemes = useMemo(
//     () => themes.filter((theme) => theme.status === "ARCHIVED"),
//     [themes],
//   );

//   const selectedThemes = useMemo(
//     () => activeThemes.filter((theme) => selectedThemeIds.includes(theme.id)),
//     [activeThemes, selectedThemeIds],
//   );

//   function toggleThemeSelection(themeId: string) {
//     setSelectedThemeIds((current) =>
//       current.includes(themeId)
//         ? current.filter((id) => id !== themeId)
//         : [...current, themeId],
//     );
//   }

//   function clearSelection() {
//     setSelectedThemeIds([]);
//   }

//   function handleMergeCompleted() {
//     clearSelection();
//     setMergeDialogOpen(false);
//   }

//   return (
//     <section className="space-y-6">
//       <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
//         <div>
//           <h2 className="text-xl font-semibold">Theme review queue</h2>

//           <p className="mt-1 text-sm text-muted-foreground">
//             Select related themes to merge, or review them individually.
//           </p>
//         </div>

//         {selectedThemeIds.length > 0 && (
//           <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/30 p-2">
//             <span className="px-2 text-sm font-medium">
//               {selectedThemeIds.length} selected
//             </span>

//             <Button
//               type="button"
//               size="sm"
//               disabled={selectedThemeIds.length < 2}
//               onClick={() => setMergeDialogOpen(true)}
//             >
//               <GitMerge className="size-4" />
//               Merge themes
//             </Button>

//             <Button
//               type="button"
//               size="icon-sm"
//               variant="ghost"
//               onClick={clearSelection}
//               aria-label="Clear selection"
//             >
//               <X className="size-4" />
//             </Button>
//           </div>
//         )}
//       </div>

//       <div className="space-y-5">
//         {activeThemes.map((theme) => (
//           <ReviewableThemeCard
//             key={theme.id}
//             theme={theme}
//             selected={selectedThemeIds.includes(theme.id)}
//             onSelectionChange={() => toggleThemeSelection(theme.id)}
//           />
//         ))}
//       </div>

//       <ArchivedThemes themes={archivedThemes} />

//       <MergeThemesDialog
//         datasetId={datasetId}
//         themes={selectedThemes}
//         open={mergeDialogOpen}
//         onOpenChange={setMergeDialogOpen}
//         onCompleted={handleMergeCompleted}
//       />
//     </section>
//   );
// }
