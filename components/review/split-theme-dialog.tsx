"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Scissors, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import {
  createEmptySplitChild,
  type SplitChildDraft,
} from "@/lib/review/split-types";
import type { ReviewTheme } from "@/lib/review/types";

type SplitChildEditorProps = {
  child: SplitChildDraft;
  childIndex: number;
  feedbackLinks: ReviewTheme["feedbackLinks"];
  canRemove: boolean;
  onChange: (update: Partial<SplitChildDraft>) => void;
  onRemove: () => void;
  onAssignFeedback: (feedbackItemId: string) => void;
};

function SplitChildEditor({
  child,
  childIndex,
  feedbackLinks,
  canRemove,
  onChange,
  onRemove,
  onAssignFeedback,
}: SplitChildEditorProps) {
  return (
    <section className="rounded-2xl border p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-semibold">Child theme {childIndex + 1}</p>

          <p className="text-sm text-muted-foreground">
            {child.feedbackItemIds.length} citations
          </p>
        </div>

        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          disabled={!canRemove}
          onClick={onRemove}
          aria-label="Remove child theme"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <SplitTextField
            id={`${child.clientId}-name`}
            label="Theme name"
            value={child.name}
            onChange={(name) => onChange({ name })}
            input
          />

          <SplitTextField
            id={`${child.clientId}-summary`}
            label="Summary"
            value={child.summary}
            onChange={(summary) => onChange({ summary })}
          />

          <SplitTextField
            id={`${child.clientId}-recurring`}
            label="Observed problem"
            value={child.recurringProblem}
            onChange={(recurringProblem) =>
              onChange({
                recurringProblem,
              })
            }
          />

          <SplitTextField
            id={`${child.clientId}-statement`}
            label="Problem statement"
            value={child.proposedProblemStatement}
            onChange={(proposedProblemStatement) =>
              onChange({
                proposedProblemStatement,
              })
            }
          />
        </div>

        <div>
          <Label>Supporting citations</Label>

          <div className="mt-2 max-h-[520px] space-y-2 overflow-y-auto rounded-xl border p-3">
            {feedbackLinks.map((link) => {
              const checked = child.feedbackItemIds.includes(
                link.feedbackItemId,
              );

              return (
                <label
                  key={link.feedbackItemId}
                  className={[
                    "flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition",
                    checked
                      ? "border-primary bg-primary/5"
                      : "hover:bg-muted/50",
                  ].join(" ")}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() =>
                      onAssignFeedback(link.feedbackItemId)
                    }
                  />

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-muted-foreground">
                      {link.feedbackItem.referenceId}
                    </p>

                    <p className="mt-1 text-sm leading-5">
                      {link.feedbackItem.feedbackText}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

type SplitTextFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  input?: boolean;
};

function SplitTextField({
  id,
  label,
  value,
  onChange,
  input = false,
}: SplitTextFieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>

      {input ? (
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
          minLength={10}
          maxLength={1500}
          rows={3}
          required
        />
      )}
    </div>
  );
}

type SplitThemeDialogProps = {
  theme: ReviewTheme;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function SplitThemeDialog({
  theme,
  open,
  onOpenChange,
}: SplitThemeDialogProps) {
  const router = useRouter();

  const [children, setChildren] = useState<SplitChildDraft[]>([
    createEmptySplitChild(1),
    createEmptySplitChild(2),
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const assignedFeedbackIds = useMemo(
    () => new Set(children.flatMap((child) => child.feedbackItemIds)),
    [children],
  );

  const unassignedFeedback = theme.feedbackLinks.filter(
    (link) => !assignedFeedbackIds.has(link.feedbackItemId),
  );

  function updateChild(clientId: string, update: Partial<SplitChildDraft>) {
    setChildren((current) =>
      current.map((child) =>
        child.clientId === clientId
          ? {
              ...child,
              ...update,
            }
          : child,
      ),
    );
  }

  function addChild() {
    if (children.length >= 10) {
      toast.error("A theme can be split into at most 10 child themes.");
      return;
    }

    setChildren((current) => [
      ...current,
      createEmptySplitChild(current.length + 1),
    ]);
  }

  function removeChild(clientId: string) {
    if (children.length <= 2) {
      toast.error("A split requires at least two child themes.");
      return;
    }

    setChildren((current) =>
      current.filter((child) => child.clientId !== clientId),
    );
  }

  function toggleFeedbackAssignment({
    childId,
    feedbackItemId,
  }: {
    childId: string;
    feedbackItemId: string;
  }) {
    setChildren((current) =>
      current.map((child) => {
        const withoutFeedback = {
          ...child,
          feedbackItemIds: child.feedbackItemIds.filter(
            (id) => id !== feedbackItemId,
          ),
        };

        if (child.clientId !== childId) {
          return withoutFeedback;
        }

        return {
          ...withoutFeedback,
          feedbackItemIds: [...withoutFeedback.feedbackItemIds, feedbackItemId],
        };
      }),
    );
  }

  function resetForm() {
    setChildren([createEmptySplitChild(1), createEmptySplitChild(2)]);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (unassignedFeedback.length > 0) {
      toast.error("Assign every citation to a child theme.");
      return;
    }

    const emptyChild = children.find(
      (child) => child.feedbackItemIds.length === 0,
    );

    if (emptyChild) {
      toast.error("Every child theme requires at least one citation.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/themes/${theme.id}/split`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          children: children.map(({ clientId: _clientId, ...child }) => ({
            ...child,
            name: child.name.trim(),
            summary: child.summary.trim(),
            recurringProblem: child.recurringProblem.trim(),
            proposedProblemStatement: child.proposedProblemStatement.trim(),
          })),
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? "Unable to split the theme.");
      }

      toast.success("Theme split successfully.");

      resetForm();
      onOpenChange(false);
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Unable to split the theme.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const invalidContent = children.some(
    (child) =>
      child.name.trim().length < 3 ||
      child.summary.trim().length < 10 ||
      child.recurringProblem.trim().length < 10 ||
      child.proposedProblemStatement.trim().length < 10 ||
      child.feedbackItemIds.length === 0,
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting) {
          resetForm();
        }

        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-6xl">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Scissors className="size-5" />
              Split theme
            </DialogTitle>

            <DialogDescription>
              Divide “{theme.name}” into focused child themes and assign each
              citation exactly once.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/30 p-4">
              <div>
                <p className="font-medium">Citation assignment</p>

                <p className="text-sm text-muted-foreground">
                  {assignedFeedbackIds.size} of {theme.feedbackLinks.length}{" "}
                  assigned
                </p>
              </div>

              <Badge
                variant={
                  unassignedFeedback.length === 0 ? "default" : "secondary"
                }
              >
                {unassignedFeedback.length} unassigned
              </Badge>
            </div>

            <div className="space-y-6">
              {children.map((child, childIndex) => (
                <SplitChildEditor
                  key={child.clientId}
                  child={child}
                  childIndex={childIndex}
                  feedbackLinks={theme.feedbackLinks}
                  canRemove={children.length > 2}
                  onChange={(update) => updateChild(child.clientId, update)}
                  onRemove={() => removeChild(child.clientId)}
                  onAssignFeedback={(feedbackItemId) =>
                    toggleFeedbackAssignment({
                      childId: child.clientId,
                      feedbackItemId,
                    })
                  }
                />
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={addChild}
              disabled={children.length >= 10}
            >
              <Plus className="size-4" />
              Add child theme
            </Button>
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

            <Button
              type="submit"
              disabled={
                isSubmitting || invalidContent || unassignedFeedback.length > 0
              }
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Scissors className="size-4" />
              )}
              Split into {children.length} themes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
