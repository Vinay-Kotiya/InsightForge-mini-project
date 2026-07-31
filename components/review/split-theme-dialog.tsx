"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Archive,
  CheckCircle2,
  CircleDashed,
  Layers3,
  Loader2,
  MessageSquareText,
  Plus,
  Scissors,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  createEmptySplitChild,
  type SplitChildDraft,
} from "@/lib/review/split-types";
import type { ReviewTheme } from "@/lib/review/types";

import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

const MIN_CHILD_THEME_COUNT = 2;
const MAX_CHILD_THEME_COUNT = 10;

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
  const formKey = `${theme.id}-${open ? "open" : "closed"}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <SplitThemeDialogContent
          key={formKey}
          theme={theme}
          onOpenChange={onOpenChange}
        />
      ) : null}
    </Dialog>
  );
}

type SplitThemeDialogContentProps = {
  theme: ReviewTheme;
  onOpenChange: (open: boolean) => void;
};

function SplitThemeDialogContent({
  theme,
  onOpenChange,
}: SplitThemeDialogContentProps) {
  const router = useRouter();

  const [children, setChildren] = useState<SplitChildDraft[]>([
    createEmptySplitChild(1),
    createEmptySplitChild(2),
  ]);

  const [activeChildId, setActiveChildId] = useState<string>(
    children[0]?.clientId ?? "",
  );

  const [isSubmitting, setIsSubmitting] = useState(false);

  const assignedFeedbackIds = useMemo(
    () => new Set(children.flatMap((child) => child.feedbackItemIds)),
    [children],
  );

  const unassignedFeedback = useMemo(
    () =>
      theme.feedbackLinks.filter(
        (link) => !assignedFeedbackIds.has(link.feedbackItemId),
      ),
    [assignedFeedbackIds, theme.feedbackLinks],
  );

  const assignmentPercentage =
    theme.feedbackLinks.length === 0
      ? 0
      : Math.round(
          (assignedFeedbackIds.size / theme.feedbackLinks.length) * 100,
        );

  const invalidChildren = useMemo(
    () =>
      children.filter(
        (child) =>
          child.name.trim().length < 3 ||
          child.summary.trim().length < 10 ||
          child.recurringProblem.trim().length < 10 ||
          child.proposedProblemStatement.trim().length < 10 ||
          child.feedbackItemIds.length === 0,
      ),
    [children],
  );

  const canSubmit =
    children.length >= MIN_CHILD_THEME_COUNT &&
    unassignedFeedback.length === 0 &&
    invalidChildren.length === 0 &&
    !isSubmitting;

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
    if (children.length >= MAX_CHILD_THEME_COUNT) {
      toast.error(
        `A theme can be split into at most ${MAX_CHILD_THEME_COUNT} child themes.`,
      );
      return;
    }

    const newChild = createEmptySplitChild(children.length + 1);

    setChildren((current) => [...current, newChild]);

    setActiveChildId(newChild.clientId);
  }

  function removeChild(clientId: string) {
    if (children.length <= MIN_CHILD_THEME_COUNT) {
      toast.error("A split requires at least two child themes.");
      return;
    }

    setChildren((current) => {
      const remaining = current.filter((child) => child.clientId !== clientId);

      if (activeChildId === clientId) {
        setActiveChildId(remaining[0]?.clientId ?? "");
      }

      return remaining;
    });
  }

  function assignFeedback({
    childId,
    feedbackItemId,
  }: {
    childId: string;
    feedbackItemId: string;
  }) {
    setChildren((current) =>
      current.map((child) => {
        const withoutFeedback = child.feedbackItemIds.filter(
          (id) => id !== feedbackItemId,
        );

        if (child.clientId !== childId) {
          return {
            ...child,
            feedbackItemIds: withoutFeedback,
          };
        }

        return {
          ...child,
          feedbackItemIds: [...withoutFeedback, feedbackItemId],
        };
      }),
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (unassignedFeedback.length > 0) {
      toast.error("Assign every citation to a child theme.");
      return;
    }

    if (invalidChildren.length > 0) {
      toast.error(
        "Complete every child theme and assign at least one citation to each.",
      );
      return;
    }

    if (isSubmitting) {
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
          children: children.map((child) => ({
            name: child.name.trim(),
            summary: child.summary.trim(),

            recurringProblem: child.recurringProblem.trim(),

            proposedProblemStatement: child.proposedProblemStatement.trim(),

            feedbackItemIds: [...new Set(child.feedbackItemIds)],
          })),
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
        throw new Error(body.message ?? "Unable to split the theme.");
      }

      toast.success(body.message ?? "Theme split successfully.");

      onOpenChange(false);
      router.refresh();
    } catch (error: unknown) {
      console.error("Theme split failed", error);

      toast.error(
        error instanceof Error ? error.message : "Unable to split the theme.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <DialogContent className="max-h-[94vh] overflow-hidden p-0 sm:max-w-[1200px]">
      <form onSubmit={handleSubmit} className="flex max-h-[94vh] flex-col">
        <DialogHeader className="border-b px-5 py-5 text-left sm:px-7">
          <div className="flex items-start gap-4">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Scissors className="size-5" />
            </div>

            <div className="min-w-0">
              <DialogTitle className="text-xl tracking-tight">
                Split theme
              </DialogTitle>

              <DialogDescription className="mt-1 max-w-3xl leading-6">
                Divide{" "}
                <span className="font-medium text-foreground">
                  “{theme.name}”
                </span>{" "}
                into focused child themes. Every citation must be assigned
                exactly once.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="grid min-h-full lg:grid-cols-[290px_minmax(0,1fr)]">
            <SplitSidebar
              childThemes={children}
              activeChildId={activeChildId}
              totalCitationCount={theme.feedbackLinks.length}
              assignedCitationCount={assignedFeedbackIds.size}
              unassignedCitationCount={unassignedFeedback.length}
              assignmentPercentage={assignmentPercentage}
              onSelectChild={setActiveChildId}
              onAddChild={addChild}
            />

            <div className="space-y-6 p-5 sm:p-7">
              <Alert className="border-blue-200 bg-blue-50/70 dark:border-blue-900 dark:bg-blue-950/30">
                <Archive className="size-4 text-blue-600" />

                <AlertDescription className="text-xs leading-5 text-blue-800 dark:text-blue-300">
                  The original theme will be archived after a successful split.
                  Every child theme will return to the queue with a pending
                  review status.
                </AlertDescription>
              </Alert>

              <div className="space-y-6">
                {children.map((child, childIndex) => (
                  <SplitChildEditor
                    key={child.clientId}
                    child={child}
                    childIndex={childIndex}
                    feedbackLinks={theme.feedbackLinks}
                    isActive={activeChildId === child.clientId}
                    canRemove={children.length > MIN_CHILD_THEME_COUNT}
                    onActivate={() => setActiveChildId(child.clientId)}
                    onChange={(update) => updateChild(child.clientId, update)}
                    onRemove={() => removeChild(child.clientId)}
                    onAssignFeedback={(feedbackItemId) =>
                      assignFeedback({
                        childId: child.clientId,
                        feedbackItemId,
                      })
                    }
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="border-t bg-background px-5 py-4 sm:px-7">
          <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SplitFooterStatus
              childCount={children.length}
              invalidChildCount={invalidChildren.length}
              unassignedCount={unassignedFeedback.length}
            />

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
                disabled={!canSubmit}
                className="min-w-44 shadow-sm"
              >
                {isSubmitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Scissors className="size-4" />
                )}

                {isSubmitting
                  ? "Splitting theme…"
                  : `Create ${children.length} child themes`}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

type SplitSidebarProps = {
  childThemes: SplitChildDraft[];
  activeChildId: string;
  totalCitationCount: number;
  assignedCitationCount: number;
  unassignedCitationCount: number;
  assignmentPercentage: number;
  onSelectChild: (clientId: string) => void;
  onAddChild: () => void;
};

function SplitSidebar({
  childThemes,
  activeChildId,
  totalCitationCount,
  assignedCitationCount,
  unassignedCitationCount,
  assignmentPercentage,
  onSelectChild,
  onAddChild,
}: SplitSidebarProps) {
  return (
    <aside className="space-y-5 border-b bg-muted/20 p-5 lg:border-b-0 lg:border-r lg:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Split overview
        </p>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <SplitMetric
            icon={Layers3}
            label="Children"
            value={childThemes.length}
          />

          <SplitMetric
            icon={MessageSquareText}
            label="Citations"
            value={totalCitationCount}
          />
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Citation assignment</p>

          <Badge
            variant={unassignedCitationCount === 0 ? "default" : "secondary"}
            className={
              unassignedCitationCount === 0
                ? "bg-emerald-600 text-white hover:bg-emerald-600"
                : ""
            }
          >
            {unassignedCitationCount === 0
              ? "Complete"
              : `${unassignedCitationCount} left`}
          </Badge>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {assignedCitationCount} of {totalCitationCount} assigned
            </span>

            <span className="font-medium">{assignmentPercentage}%</span>
          </div>

          <Progress value={assignmentPercentage} />
        </div>
      </div>

      <Separator />

      <div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold">Child themes</p>

          <span className="text-xs text-muted-foreground">
            {childThemes.length}/{MAX_CHILD_THEME_COUNT}
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {childThemes.map((child, index) => {
            const isActive = child.clientId === activeChildId;

            const isComplete =
              child.name.trim().length >= 3 &&
              child.summary.trim().length >= 10 &&
              child.recurringProblem.trim().length >= 10 &&
              child.proposedProblemStatement.trim().length >= 10 &&
              child.feedbackItemIds.length > 0;

            return (
              <button
                key={child.clientId}
                type="button"
                onClick={() => onSelectChild(child.clientId)}
                className={[
                  "flex w-full items-start gap-3 rounded-xl border p-3 text-left",
                  "transition-all duration-200",
                  isActive
                    ? "border-primary/30 bg-primary/8 shadow-sm"
                    : "bg-background hover:border-primary/20 hover:bg-primary/5",
                ].join(" ")}
              >
                <div
                  className={[
                    "flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-[10px] font-semibold",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  ].join(" ")}
                >
                  {index + 1}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {child.name.trim() || `Child theme ${index + 1}`}
                  </p>

                  <p className="mt-1 text-xs text-muted-foreground">
                    {child.feedbackItemIds.length} citations
                  </p>
                </div>

                {isComplete ? (
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" />
                ) : (
                  <CircleDashed className="mt-0.5 size-4 shrink-0 text-amber-600" />
                )}
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={onAddChild}
          disabled={childThemes.length >= MAX_CHILD_THEME_COUNT}
          className="mt-3 w-full border-dashed"
        >
          <Plus className="size-4" />
          Add child theme
        </Button>
      </div>
    </aside>
  );
}

type SplitChildEditorProps = {
  child: SplitChildDraft;
  childIndex: number;
  feedbackLinks: ReviewTheme["feedbackLinks"];
  isActive: boolean;
  canRemove: boolean;
  onActivate: () => void;
  onChange: (update: Partial<SplitChildDraft>) => void;
  onRemove: () => void;
  onAssignFeedback: (feedbackItemId: string) => void;
};

function SplitChildEditor({
  child,
  childIndex,
  feedbackLinks,
  isActive,
  canRemove,
  onActivate,
  onChange,
  onRemove,
  onAssignFeedback,
}: SplitChildEditorProps) {
  const assignedCount = child.feedbackItemIds.length;

  return (
    <section
      onFocusCapture={onActivate}
      className={[
        "overflow-hidden rounded-2xl border bg-card",
        "transition-all duration-300",
        isActive
          ? "border-primary/30 shadow-md ring-1 ring-primary/10"
          : "border-border/70 shadow-sm",
      ].join(" ")}
    >
      <header className="flex flex-col gap-4 border-b bg-muted/15 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <div
            className={[
              "flex size-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-semibold",
              isActive
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
            ].join(" ")}
          >
            {childIndex + 1}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold">Child theme {childIndex + 1}</h3>

              <Badge variant="outline" className="rounded-full bg-background">
                {assignedCount} {assignedCount === 1 ? "citation" : "citations"}
              </Badge>
            </div>

            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Define a focused finding and assign its supporting evidence.
            </p>
          </div>
        </div>

        <Button
          type="button"
          size="icon"
          variant="ghost"
          disabled={!canRemove}
          onClick={onRemove}
          aria-label={`Remove child theme ${childIndex + 1}`}
          className="shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </Button>
      </header>

      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.9fr)]">
        <div className="space-y-5 p-4 sm:p-5">
          <SplitTextField
            id={`${child.clientId}-name`}
            label="Theme name"
            description="Use a concise title for this focused feedback pattern."
            value={child.name}
            onChange={(name) => onChange({ name })}
            input
            minLength={3}
            maxLength={120}
          />

          <SplitTextField
            id={`${child.clientId}-summary`}
            label="Executive summary"
            description="Briefly explain the evidence represented by this child theme."
            value={child.summary}
            onChange={(summary) => onChange({ summary })}
            minLength={10}
            maxLength={1500}
          />

          <SplitTextField
            id={`${child.clientId}-recurring`}
            label="Observed problem"
            description="Describe the affected users, difficulty, context, and consequence."
            value={child.recurringProblem}
            onChange={(recurringProblem) =>
              onChange({
                recurringProblem,
              })
            }
            minLength={10}
            maxLength={1500}
          />

          <SplitTextField
            id={`${child.clientId}-statement`}
            label="Problem statement"
            description="Frame the user problem without prescribing a roadmap solution."
            value={child.proposedProblemStatement}
            onChange={(proposedProblemStatement) =>
              onChange({
                proposedProblemStatement,
              })
            }
            minLength={10}
            maxLength={1500}
          />
        </div>

        <div className="border-t bg-muted/10 p-4 lg:border-l lg:border-t-0 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <Label>Supporting citations</Label>

              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Selecting a citation moves it from any other child theme.
              </p>
            </div>

            <Badge variant="secondary" className="shrink-0 rounded-full">
              {assignedCount} assigned
            </Badge>
          </div>

          <div className="mt-4 max-h-[560px] space-y-2 overflow-y-auto pr-1">
            {feedbackLinks.map((link) => {
              const checked = child.feedbackItemIds.includes(
                link.feedbackItemId,
              );

              return (
                <label
                  key={link.feedbackItemId}
                  className={[
                    "group flex cursor-pointer items-start gap-3 rounded-xl border p-3",
                    "transition-all duration-200",
                    checked
                      ? "border-primary/30 bg-primary/8 shadow-sm"
                      : "bg-background hover:border-primary/20 hover:bg-primary/5",
                  ].join(" ")}
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() =>
                      onAssignFeedback(link.feedbackItemId)
                    }
                    aria-label={`Assign ${link.feedbackItem.referenceId} to child theme ${childIndex + 1}`}
                    className="mt-0.5"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant="secondary"
                        className="font-mono text-[10px]"
                      >
                        {link.feedbackItem.referenceId}
                      </Badge>

                      {checked && (
                        <span className="text-[10px] font-medium text-primary">
                          Assigned here
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-6">
                      {link.feedbackItem.feedbackText}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      <span>{link.feedbackItem.source}</span>

                      <span>{link.feedbackItem.userType}</span>

                      <span>{link.feedbackItem.productArea}</span>
                    </div>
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
  description: string;
  value: string;
  onChange: (value: string) => void;
  input?: boolean;
  minLength: number;
  maxLength: number;
};

function SplitTextField({
  id,
  label,
  description,
  value,
  onChange,
  input = false,
  minLength,
  maxLength,
}: SplitTextFieldProps) {
  const isValid = value.trim().length >= minLength;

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

        <span
          className={[
            "shrink-0 font-mono text-[10px]",
            isValid ? "text-muted-foreground" : "text-amber-600",
          ].join(" ")}
        >
          {value.length}/{maxLength}
        </span>
      </div>

      {input ? (
        <Input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          minLength={minLength}
          maxLength={maxLength}
          required
          className="h-11"
        />
      ) : (
        <Textarea
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          minLength={minLength}
          maxLength={maxLength}
          rows={4}
          required
          className="min-h-28 resize-y leading-6"
        />
      )}
    </div>
  );
}

type SplitMetricProps = {
  icon: React.ComponentType<{
    className?: string;
  }>;
  label: string;
  value: number;
};

function SplitMetric({ icon: Icon, label, value }: SplitMetricProps) {
  return (
    <div className="rounded-xl border bg-background p-3">
      <Icon className="size-4 text-muted-foreground" />

      <p className="mt-3 text-xl font-semibold tracking-tight">{value}</p>

      <p className="mt-0.5 text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}

function SplitFooterStatus({
  childCount,
  invalidChildCount,
  unassignedCount,
}: {
  childCount: number;
  invalidChildCount: number;
  unassignedCount: number;
}) {
  if (invalidChildCount === 0 && unassignedCount === 0) {
    return (
      <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 className="size-4" />
        Ready to create {childCount} child themes.
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <AlertCircle className="size-4 text-amber-600" />

      <span>
        {unassignedCount > 0
          ? `${unassignedCount} citations remain unassigned.`
          : `${invalidChildCount} child themes are incomplete.`}
      </span>
    </div>
  );
}
