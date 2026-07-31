"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GitMerge, Loader2, MessageSquareText } from "lucide-react";
import { toast } from "sonner";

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
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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

const emptyForm: MergeFormState = {
  name: "",
  summary: "",
  recurringProblem: "",
  proposedProblemStatement: "",
};

export function MergeThemesDialog({
  datasetId,
  themes,
  open,
  onOpenChange,
  onCompleted,
}: MergeThemesDialogProps) {
  const router = useRouter();

  const [form, setForm] = useState<MergeFormState>(emptyForm);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const uniqueFeedbackCount = useMemo(() => {
    const ids = new Set<string>();

    for (const theme of themes) {
      for (const link of theme.feedbackLinks) {
        ids.add(link.feedbackItemId);
      }
    }

    return ids.size;
  }, [themes]);

  useEffect(() => {
    if (!open || themes.length < 2) {
      return;
    }

    setForm({
      name: createSuggestedMergeName(themes),
      summary: createSuggestedSummary(themes),
      recurringProblem: createSuggestedRecurringProblem(themes),
      proposedProblemStatement: createSuggestedProblemStatement(themes),
    });
  }, [open, themes]);

  function updateField(field: keyof MergeFormState, value: string) {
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

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? "Unable to merge themes.");
      }

      toast.success("Themes merged successfully.");

      onCompleted();
      router.refresh();
    } catch (error: unknown) {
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GitMerge className="size-5" />
              Merge selected themes
            </DialogTitle>

            <DialogDescription>
              The selected themes will be archived. A new merged theme will
              enter the review queue as pending.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-6">
            <section className="rounded-xl border bg-muted/30 p-4">
              <p className="text-sm font-medium">Selected themes</p>

              <div className="mt-3 flex flex-wrap gap-2">
                {themes.map((theme) => (
                  <Badge key={theme.id} variant="secondary">
                    {theme.name}
                  </Badge>
                ))}
              </div>

              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <MessageSquareText className="size-4" />
                {uniqueFeedbackCount} unique supporting citations
              </div>
            </section>

            <MergeField
              id="merge-name"
              label="Merged theme name"
              value={form.name}
              onChange={(value) => updateField("name", value)}
              type="input"
            />

            <MergeField
              id="merge-summary"
              label="Summary"
              value={form.summary}
              onChange={(value) => updateField("summary", value)}
            />

            <MergeField
              id="merge-recurring-problem"
              label="Observed recurring problem"
              value={form.recurringProblem}
              onChange={(value) => updateField("recurringProblem", value)}
            />

            <MergeField
              id="merge-problem-statement"
              label="Proposed problem statement"
              value={form.proposedProblemStatement}
              onChange={(value) =>
                updateField("proposedProblemStatement", value)
              }
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSubmitting || isInvalid}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <GitMerge className="size-4" />
              )}
              Merge themes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type MergeFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "input" | "textarea";
};

function MergeField({
  id,
  label,
  value,
  onChange,
  type = "textarea",
}: MergeFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>

      {type === "input" ? (
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          minLength={3}
          maxLength={120}
          required
        />
      ) : (
        <Textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          minLength={10}
          maxLength={1500}
          required
        />
      )}
    </div>
  );
}

function createSuggestedMergeName(themes: ReviewTheme[]) {
  return themes
    .map((theme) => theme.name)
    .join(" and ")
    .slice(0, 120);
}

function createSuggestedSummary(themes: ReviewTheme[]) {
  return themes
    .map((theme) => theme.summary)
    .join(" ")
    .slice(0, 1500);
}

function createSuggestedRecurringProblem(themes: ReviewTheme[]) {
  return themes
    .map((theme) => theme.recurringProblem)
    .join(" ")
    .slice(0, 1500);
}

function createSuggestedProblemStatement(themes: ReviewTheme[]) {
  return themes
    .map((theme) => theme.proposedProblemStatement)
    .join(" ")
    .slice(0, 1500);
}
