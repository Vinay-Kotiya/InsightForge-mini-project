"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  GitMerge,
  Layers3,
  Loader2,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import type { ReviewTheme } from "@/lib/review/types";

type MergeThemesDialogProps = {
  datasetId: string;
  themes: ReviewTheme[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCompleted: () => void;
};

type MergeFormState = {
  name: string;
  summary: string;
  recurringProblem: string;
  proposedProblemStatement: string;
};

export function MergeThemesDialog({
  datasetId,
  themes,
  open,
  onOpenChange,
  onCompleted,
}: MergeThemesDialogProps) {
  const formKey = themes
    .map((theme) => theme.id)
    .sort()
    .join("-");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <MergeThemesDialogContent
          key={formKey}
          datasetId={datasetId}
          themes={themes}
          onOpenChange={onOpenChange}
          onCompleted={onCompleted}
        />
      ) : null}
    </Dialog>
  );
}

type MergeThemesDialogContentProps = {
  datasetId: string;
  themes: ReviewTheme[];
  onOpenChange: (open: boolean) => void;
  onCompleted: () => void;
};

function MergeThemesDialogContent({
  datasetId,
  themes,
  onOpenChange,
  onCompleted,
}: MergeThemesDialogContentProps) {
  const router = useRouter();

  const [form, setForm] = useState<MergeFormState>(() =>
    createInitialMergeForm(themes),
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const uniqueFeedbackCount = useMemo(() => {
    const feedbackIds = new Set<string>();

    for (const theme of themes) {
      for (const link of theme.feedbackLinks) {
        feedbackIds.add(link.feedbackItemId);
      }
    }

    return feedbackIds.size;
  }, [themes]);

  const duplicateCitationCount = useMemo(() => {
    const allCitationCount = themes.reduce(
      (count, theme) => count + theme.feedbackLinks.length,
      0,
    );

    return allCitationCount - uniqueFeedbackCount;
  }, [themes, uniqueFeedbackCount]);

  function updateField<K extends keyof MergeFormState>(
    field: K,
    value: MergeFormState[K],
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (themes.length < 2) {
      toast.error("Select at least two themes to merge.");
      return;
    }

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/datasets/${datasetId}/themes/merge`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          themeIds: themes.map((theme) => theme.id),

          name: form.name.trim(),
          summary: form.summary.trim(),

          recurringProblem: form.recurringProblem.trim(),

          proposedProblemStatement: form.proposedProblemStatement.trim(),
        }),
      });

      const contentType = response.headers.get("content-type");

      const body: {
        success?: boolean;
        message?: string;
      } = contentType?.includes("application/json")
        ? await response.json()
        : {};

      if (!response.ok) {
        throw new Error(body.message ?? "Unable to merge themes.");
      }

      toast.success(body.message ?? "Themes merged successfully.");

      onCompleted();
      router.refresh();
    } catch (error: unknown) {
      console.error("Theme merge failed", error);

      toast.error(
        error instanceof Error ? error.message : "Unable to merge themes.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const isInvalid =
    themes.length < 2 ||
    form.name.trim().length < 3 ||
    form.summary.trim().length < 10 ||
    form.recurringProblem.trim().length < 10 ||
    form.proposedProblemStatement.trim().length < 10;

  return (
    <DialogContent className="max-h-[92vh] overflow-hidden p-0 sm:max-w-5xl">
      <form onSubmit={handleSubmit} className="flex max-h-[92vh] flex-col">
        <DialogHeader className="border-b px-5 py-5 text-left sm:px-7">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <GitMerge className="size-5" />
            </div>

            <div>
              <DialogTitle className="text-xl tracking-tight">
                Merge selected themes
              </DialogTitle>

              <DialogDescription className="mt-1 max-w-2xl leading-6">
                Consolidate related findings into one focused theme while
                preserving all unique supporting evidence.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid lg:grid-cols-[300px_minmax(0,1fr)]">
            <aside className="space-y-5 border-b bg-muted/20 p-5 lg:border-b-0 lg:border-r lg:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  Merge summary
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2">
                  <SummaryMetric
                    icon={Layers3}
                    label="Themes"
                    value={themes.length}
                  />

                  <SummaryMetric
                    icon={MessageSquareText}
                    label="Citations"
                    value={uniqueFeedbackCount}
                  />
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-semibold">Selected themes</p>

                <div className="mt-3 space-y-2">
                  {themes.map((theme, index) => (
                    <div
                      key={theme.id}
                      className="rounded-xl border bg-background p-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-mono text-[10px] font-semibold text-primary">
                          {index + 1}
                        </div>

                        <div className="min-w-0">
                          <p className="line-clamp-2 text-sm font-medium leading-5">
                            {theme.name}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {theme.feedbackLinks.length} supporting citations
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Alert className="border-amber-200 bg-amber-50/70 dark:border-amber-900 dark:bg-amber-950/30">
                <Archive className="size-4 text-amber-600" />

                <AlertDescription className="text-xs leading-5 text-amber-800 dark:text-amber-300">
                  Source themes will be archived, not deleted. The merged theme
                  will return to the queue as pending review.
                </AlertDescription>
              </Alert>

              {duplicateCitationCount > 0 && (
                <div className="flex items-start gap-2 rounded-xl border bg-background p-3 text-xs leading-5 text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />

                  <span>
                    {duplicateCitationCount} duplicate{" "}
                    {duplicateCitationCount === 1
                      ? "citation will"
                      : "citations will"}{" "}
                    be removed automatically.
                  </span>
                </div>
              )}
            </aside>

            <div className="space-y-6 p-5 sm:p-7">
              <div>
                <p className="text-sm font-semibold">Merged finding</p>

                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Review and refine the suggested content before creating the
                  new theme.
                </p>
              </div>

              <MergeField
                id="merge-name"
                label="Theme name"
                description="Use a concise label that represents the combined finding."
                value={form.name}
                onChange={(value) => updateField("name", value)}
                type="input"
                maxLength={120}
              />

              <MergeField
                id="merge-summary"
                label="Executive summary"
                description="Briefly summarize the combined feedback pattern."
                value={form.summary}
                onChange={(value) => updateField("summary", value)}
                maxLength={1500}
              />

              <MergeField
                id="merge-recurring-problem"
                label="Observed recurring problem"
                description="Describe the affected users, difficulty, context, and consequence."
                value={form.recurringProblem}
                onChange={(value) => updateField("recurringProblem", value)}
                maxLength={1500}
              />

              <MergeField
                id="merge-problem-statement"
                label="Proposed problem statement"
                description="State the user problem without prioritizing or prescribing a roadmap."
                value={form.proposedProblemStatement}
                onChange={(value) =>
                  updateField("proposedProblemStatement", value)
                }
                maxLength={1500}
              />

              <div className="rounded-xl border border-primary/15 bg-primary/5 p-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />

                  <p className="text-xs leading-5 text-muted-foreground">
                    This is a human-reviewed operation. The application will
                    deterministically combine and deduplicate citations, but it
                    will not approve the resulting theme automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="border-t bg-background px-5 py-4 sm:px-7">
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              The new theme must be reviewed again before report creation.
            </p>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSubmitting || isInvalid}
                className="min-w-36 shadow-sm"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <GitMerge className="size-4" />
                )}

                {isSubmitting ? "Merging…" : "Create merged theme"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

type SummaryMetricProps = {
  icon: React.ComponentType<{
    className?: string;
  }>;
  label: string;
  value: number;
};

function SummaryMetric({ icon: Icon, label, value }: SummaryMetricProps) {
  return (
    <div className="rounded-xl border bg-background p-3">
      <Icon className="size-4 text-muted-foreground" />

      <p className="mt-3 text-xl font-semibold tracking-tight">{value}</p>

      <p className="mt-0.5 text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

type MergeFieldProps = {
  id: string;
  label: string;
  description: string;
  value: string;
  onChange: (value: string) => void;
  type?: "input" | "textarea";
  maxLength: number;
};

function MergeField({
  id,
  label,
  description,
  value,
  onChange,
  type = "textarea",
  maxLength,
}: MergeFieldProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label htmlFor={id} className="font-medium">
            {label}
          </Label>

          <p className="mt-1 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        </div>

        <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
          {value.length}/{maxLength}
        </span>
      </div>

      {type === "input" ? (
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          minLength={3}
          maxLength={maxLength}
          required
          className="h-11"
        />
      ) : (
        <Textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          minLength={10}
          maxLength={maxLength}
          required
          className="min-h-28 resize-y leading-6"
        />
      )}
    </div>
  );
}

function createInitialMergeForm(themes: ReviewTheme[]): MergeFormState {
  return {
    name: createSuggestedMergeName(themes),
    summary: createSuggestedSummary(themes),

    recurringProblem: createSuggestedRecurringProblem(themes),

    proposedProblemStatement: createSuggestedProblemStatement(themes),
  };
}

function createSuggestedMergeName(themes: ReviewTheme[]) {
  return themes
    .map((theme) => theme.name.trim())
    .filter(Boolean)
    .join(" and ")
    .slice(0, 120);
}

function createSuggestedSummary(themes: ReviewTheme[]) {
  return themes
    .map((theme) => theme.summary.trim())
    .filter(Boolean)
    .join(" ")
    .slice(0, 1500);
}

function createSuggestedRecurringProblem(themes: ReviewTheme[]) {
  return themes
    .map((theme) => theme.recurringProblem.trim())
    .filter(Boolean)
    .join(" ")
    .slice(0, 1500);
}

function createSuggestedProblemStatement(themes: ReviewTheme[]) {
  return themes
    .map((theme) => theme.proposedProblemStatement.trim())
    .filter(Boolean)
    .join(" ")
    .slice(0, 1500);
}
