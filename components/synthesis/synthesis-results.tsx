"use client";

import { useMemo, useState } from "react";
import { GitMerge, X } from "lucide-react";

import { MergeThemesDialog } from "@/components/review/merge-themes-dialog";
import { ReviewableThemeCard } from "@/components/review/reviewable-theme-card";
import { ArchivedThemes } from "@/components/review/archived-themes";
import { Button } from "@/components/ui/button";
import type { ReviewTheme } from "@/lib/review/types";
// import { MergeThemesDialog } from "../review/merge-themes-dialog";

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

  function toggleThemeSelection(themeId: string) {
    setSelectedThemeIds((current) =>
      current.includes(themeId)
        ? current.filter((id) => id !== themeId)
        : [...current, themeId],
    );
  }

  function clearSelection() {
    setSelectedThemeIds([]);
  }

  function handleMergeCompleted() {
    clearSelection();
    setMergeDialogOpen(false);
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Theme review queue</h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Select related themes to merge, or review them individually.
          </p>
        </div>

        {selectedThemeIds.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-muted/30 p-2">
            <span className="px-2 text-sm font-medium">
              {selectedThemeIds.length} selected
            </span>

            <Button
              type="button"
              size="sm"
              disabled={selectedThemeIds.length < 2}
              onClick={() => setMergeDialogOpen(true)}
            >
              <GitMerge className="size-4" />
              Merge themes
            </Button>

            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              onClick={clearSelection}
              aria-label="Clear selection"
            >
              <X className="size-4" />
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-5">
        {activeThemes.map((theme) => (
          <ReviewableThemeCard
            key={theme.id}
            theme={theme}
            selected={selectedThemeIds.includes(theme.id)}
            onSelectionChange={() => toggleThemeSelection(theme.id)}
          />
        ))}
      </div>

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

// import { CheckCircle2, Sparkles } from "lucide-react";

// import { ArchivedThemes } from "@/components/review/archived-themes";
// import { ReviewableThemeCard } from "@/components/review/reviewable-theme-card";
// import { Card, CardContent } from "@/components/ui/card";
// import type { ReviewTheme } from "@/lib/review/types";

// type SynthesisResultsProps = {
//   themes: ReviewTheme[];
// };

// export function SynthesisResults({ themes }: SynthesisResultsProps) {
//   const activeThemes = themes.filter((theme) => theme.status !== "ARCHIVED");

//   const archivedThemes = themes.filter((theme) => theme.status === "ARCHIVED");

//   if (themes.length === 0) {
//     return (
//       <Card className="border-dashed">
//         <CardContent className="flex min-h-64 flex-col items-center justify-center text-center">
//           <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10">
//             <Sparkles className="size-5 text-primary" />
//           </div>

//           <h3 className="mt-4 font-semibold">No synthesis results yet</h3>

//           <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
//             Run AI synthesis to generate evidence-backed themes for human
//             review.
//           </p>
//         </CardContent>
//       </Card>
//     );
//   }

//   return (
//     <section className="space-y-6">
//       <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
//         <div>
//           <div className="flex items-center gap-2">
//             <CheckCircle2 className="size-5 text-primary" />

//             <h2 className="text-xl font-semibold">Theme review queue</h2>
//           </div>

//           <p className="mt-1 text-sm text-muted-foreground">
//             Review, rename, approve, reject, merge, or split the generated
//             findings.
//           </p>
//         </div>

//         <p className="text-sm text-muted-foreground">
//           {activeThemes.length} active{" "}
//           {activeThemes.length === 1 ? "theme" : "themes"}
//         </p>
//       </div>

//       <div className="space-y-5">
//         {activeThemes.map((theme) => (
//           <ReviewableThemeCard key={theme.id} theme={theme} />
//         ))}
//       </div>

//       <ArchivedThemes themes={archivedThemes} />
//     </section>
//   );
// }

// import { BrainCircuit } from "lucide-react";

// import { ThemeCard } from "@/components/synthesis/theme-card";

// type SynthesisResultsProps = {
//   themes: React.ComponentProps<typeof ThemeCard>["theme"][];
// };

// export function SynthesisResults({ themes }: SynthesisResultsProps) {
//   if (themes.length === 0) {
//     return (
//       <div className="flex min-h-64 flex-col items-center justify-center rounded-lg border border-dashed text-center">
//         <BrainCircuit className="size-10 text-muted-foreground" />

//         <h2 className="mt-4 font-semibold">No themes generated</h2>

//         <p className="mt-1 max-w-md text-sm text-muted-foreground">
//           Run AI synthesis to group feedback into evidence-linked user-problem
//           themes.
//         </p>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-4">
//       {themes.map((theme) => (
//         <ThemeCard key={theme.id} theme={theme} />
//       ))}
//     </div>
//   );
// }
