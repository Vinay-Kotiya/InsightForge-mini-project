"use client";

import { useState } from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { RenameThemeDialog } from "@/components/review/rename-theme-dialog";
import { SplitThemeDialog } from "@/components/review/split-theme-dialog";
import { ThemeReviewActions } from "@/components/review/theme-review-actions";
import { ThemeCard } from "@/components/synthesis/theme-card";
import type { ReviewTheme } from "@/lib/review/types";
// import { SplitThemeDialog } from "./split-theme-dialog";

type ReviewableThemeCardProps = {
  theme: ReviewTheme;
  selected: boolean;
  onSelectionChange: () => void;
};

export function ReviewableThemeCard({
  theme,
  selected,
  onSelectionChange,
}: ReviewableThemeCardProps) {
  const [activeDialog, setActiveDialog] = useState<"rename" | "split" | null>(
    null,
  );

  return (
    <>
      <div
        className={[
          "relative rounded-xl transition",
          selected
            ? "ring-2 ring-primary ring-offset-2 ring-offset-background"
            : "",
        ].join(" ")}
      >
        <div className="absolute left-4 top-4 z-10">
          <Checkbox
            checked={selected}
            onCheckedChange={onSelectionChange}
            aria-label={`Select ${theme.name}`}
          />
        </div>

        <div className="pl-8">
          <ThemeCard
            theme={theme}
            actions={
              <ThemeReviewActions
                themeId={theme.id}
                status={theme.status}
                onRename={() => setActiveDialog("rename")}
                onSplit={() => setActiveDialog("split")}
              />
            }
          />
        </div>
      </div>

      <RenameThemeDialog
        themeId={theme.id}
        currentName={theme.name}
        open={activeDialog === "rename"}
        onOpenChange={(open) => setActiveDialog(open ? "rename" : null)}
      />

      <SplitThemeDialog
        theme={theme}
        open={activeDialog === "split"}
        onOpenChange={(open) => setActiveDialog(open ? "split" : null)}
      />
    </>
  );
}

// "use client";

// import { useState } from "react";

// import { RenameThemeDialog } from "@/components/review/rename-theme-dialog";
// import { ThemeReviewActions } from "@/components/review/theme-review-actions";
// import { ThemeCard } from "@/components/synthesis/theme-card";
// import type { ReviewTheme } from "@/lib/review/types";

// type ReviewableThemeCardProps = {
//   theme: ReviewTheme;
// };

// export function ReviewableThemeCard({ theme }: ReviewableThemeCardProps) {
//   const [activeDialog, setActiveDialog] = useState<"rename" | "split" | null>(
//     null,
//   );

//   return (
//     <>
//       <ThemeCard
//         theme={theme}
//         actions={
//           <ThemeReviewActions
//             themeId={theme.id}
//             status={theme.status}
//             onRename={() => setActiveDialog("rename")}
//             onSplit={() => setActiveDialog("split")}
//           />
//         }
//       />

//       <RenameThemeDialog
//         themeId={theme.id}
//         currentName={theme.name}
//         open={activeDialog === "rename"}
//         onOpenChange={(open) => {
//           setActiveDialog(open ? "rename" : null);
//         }}
//       />

//       {/* Add SplitThemeDialog here later */}
//     </>
//   );
// }

// "use client";

// import { useState } from "react";

// import { RenameThemeDialog } from "@/components/review/rename-theme-dialog";
// import { ThemeReviewActions } from "@/components/review/theme-review-actions";
// import { ThemeCard } from "@/components/synthesis/theme-card";

// type ReviewableThemeCardProps = {
//   theme: React.ComponentProps<typeof ThemeCard>["theme"];
// };

// export function ReviewableThemeCard({ theme }: ReviewableThemeCardProps) {
//   const [renameOpen, setRenameOpen] = useState(false);

//   return (
//     <>
//       <ThemeCard
//         theme={theme}
//         actions={
//           <ThemeReviewActions
//             themeId={theme.id}
//             status={theme.status}
//             onRename={() => setRenameOpen(true)}
//           />
//         }
//       />

//       <RenameThemeDialog
//         themeId={theme.id}
//         currentName={theme.name}
//         open={renameOpen}
//         onOpenChange={setRenameOpen}
//       />
//     </>
//   );
// }
