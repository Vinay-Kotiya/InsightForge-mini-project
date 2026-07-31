"use client";

import { useState } from "react";
import { Check, CircleDashed, Merge, XCircle } from "lucide-react";

import { RenameThemeDialog } from "@/components/review/rename-theme-dialog";
import { SplitThemeDialog } from "@/components/review/split-theme-dialog";
import { ThemeReviewActions } from "@/components/review/theme-review-actions";
import { ThemeCard } from "@/components/synthesis/theme-card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import type { ReviewTheme } from "@/lib/review/types";

type ReviewableThemeCardProps = {
  theme: ReviewTheme;
  index?: number;
  selected: boolean;
  onSelectionChange: () => void;
};

export function ReviewableThemeCard({
  theme,
  index,
  selected,
  onSelectionChange,
}: ReviewableThemeCardProps) {
  const [activeDialog, setActiveDialog] = useState<"rename" | "split" | null>(
    null,
  );

  const statusStyle = getThemeStatusStyle(theme.status);

  const StatusIcon = statusStyle.icon;

  return (
    <>
      <article
        className={[
          "group relative overflow-hidden rounded-2xl",
          "transition-all duration-300 ease-out",
          selected
            ? "translate-x-0.5 ring-2 ring-primary ring-offset-2 ring-offset-background"
            : "hover:-translate-y-0.5 hover:shadow-md",
        ].join(" ")}
      >
        <div
          className={[
            "absolute inset-y-0 left-0 z-10 w-1",
            statusStyle.barClassName,
          ].join(" ")}
        />

        <div className="absolute left-4 top-4 z-20 flex items-center gap-2">
          <label
            className={[
              "flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 shadow-sm backdrop-blur",
              "transition-all duration-200",
              selected
                ? "border-primary/30 bg-primary text-primary-foreground"
                : "border-border bg-background/90 hover:border-primary/30 hover:bg-primary/5",
            ].join(" ")}
          >
            <Checkbox
              checked={selected}
              onCheckedChange={() => onSelectionChange()}
              aria-label={`Select ${theme.name}`}
              className={
                selected
                  ? "border-primary-foreground/60 data-[state=checked]:bg-primary-foreground data-[state=checked]:text-primary"
                  : ""
              }
            />

            <span className="text-xs font-medium">
              {selected ? "Selected" : "Select"}
            </span>
          </label>

          {index && (
            <Badge
              variant="outline"
              className="hidden rounded-lg bg-background/90 font-mono text-[10px] shadow-sm sm:inline-flex"
            >
              #{index.toString().padStart(2, "0")}
            </Badge>
          )}
        </div>

        {selected && (
          <div className="absolute right-4 top-4 z-20 hidden sm:block">
            <Badge className="gap-1.5 rounded-full shadow-sm">
              <Merge className="size-3.5" />
              Merge selection
            </Badge>
          </div>
        )}

        <div className="pt-12 sm:pt-10">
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

        <div className="pointer-events-none absolute bottom-4 left-4 z-10">
          <div
            className={[
              "flex size-7 items-center justify-center rounded-full border bg-background shadow-sm",
              statusStyle.iconClassName,
            ].join(" ")}
          >
            <StatusIcon className="size-3.5" />
          </div>
        </div>
      </article>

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

function getThemeStatusStyle(status: ReviewTheme["status"]) {
  switch (status) {
    case "APPROVED":
      return {
        icon: Check,
        barClassName: "bg-emerald-500",
        iconClassName:
          "border-emerald-200 text-emerald-600 dark:border-emerald-900 dark:text-emerald-400",
      };

    case "REJECTED":
      return {
        icon: XCircle,
        barClassName: "bg-red-500",
        iconClassName:
          "border-red-200 text-red-600 dark:border-red-900 dark:text-red-400",
      };

    default:
      return {
        icon: CircleDashed,
        barClassName: "bg-amber-500",
        iconClassName:
          "border-amber-200 text-amber-600 dark:border-amber-900 dark:text-amber-400",
      };
  }
}
