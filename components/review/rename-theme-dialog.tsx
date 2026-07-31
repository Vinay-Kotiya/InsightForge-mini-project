"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { History, Loader2, PencilLine } from "lucide-react";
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

const MIN_THEME_NAME_LENGTH = 3;
const MAX_THEME_NAME_LENGTH = 120;

type RenameThemeDialogProps = {
  themeId: string;
  currentName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function RenameThemeDialog({
  themeId,
  currentName,
  open,
  onOpenChange,
}: RenameThemeDialogProps) {
  const formKey = `${themeId}-${currentName}-${open ? "open" : "closed"}`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? (
        <RenameThemeDialogContent
          key={formKey}
          themeId={themeId}
          currentName={currentName}
          onOpenChange={onOpenChange}
        />
      ) : null}
    </Dialog>
  );
}

type RenameThemeDialogContentProps = {
  themeId: string;
  currentName: string;
  onOpenChange: (open: boolean) => void;
};

function RenameThemeDialogContent({
  themeId,
  currentName,
  onOpenChange,
}: RenameThemeDialogContentProps) {
  const router = useRouter();

  const [name, setName] = useState(currentName);

  const [isSaving, setIsSaving] = useState(false);

  const normalizedName = name.trim();

  const hasChanged = normalizedName !== currentName.trim();

  const isValid =
    normalizedName.length >= MIN_THEME_NAME_LENGTH &&
    normalizedName.length <= MAX_THEME_NAME_LENGTH;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!hasChanged) {
      toast.info("The theme name has not changed.");
      return;
    }

    if (!isValid || isSaving) {
      return;
    }

    setIsSaving(true);

    try {
      const response = await fetch(`/api/themes/${themeId}/rename`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: normalizedName,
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
        throw new Error(body.message ?? "Unable to rename the theme.");
      }

      toast.success(body.message ?? "Theme renamed.");

      onOpenChange(false);
      router.refresh();
    } catch (error: unknown) {
      console.error("Theme rename failed", error);

      toast.error(
        error instanceof Error ? error.message : "Unable to rename the theme.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <DialogContent className="overflow-hidden p-0 sm:max-w-xl">
      <form onSubmit={handleSubmit}>
        <DialogHeader className="border-b px-5 py-5 text-left sm:px-6">
          <div className="flex items-start gap-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <PencilLine className="size-5" />
            </div>

            <div>
              <DialogTitle className="text-xl tracking-tight">
                Rename theme
              </DialogTitle>

              <DialogDescription className="mt-1 leading-6">
                Change the human-readable title while preserving the theme’s
                evidence, status, and review history.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-5 px-5 py-6 sm:px-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="theme-name">Theme name</Label>

              <span
                className={[
                  "font-mono text-[10px]",
                  isValid ? "text-muted-foreground" : "text-amber-600",
                ].join(" ")}
              >
                {name.length}/{MAX_THEME_NAME_LENGTH}
              </span>
            </div>

            <Input
              id="theme-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={MIN_THEME_NAME_LENGTH}
              maxLength={MAX_THEME_NAME_LENGTH}
              required
              autoFocus
              disabled={isSaving}
              className="h-11 text-base"
            />

            <p className="text-xs leading-5 text-muted-foreground">
              Use a concise title that accurately represents the supporting
              feedback.
            </p>
          </div>

          <div className="rounded-xl border bg-muted/20 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              Current name
            </p>

            <p className="mt-2 text-sm font-medium leading-6">{currentName}</p>
          </div>

          <Alert className="border-blue-200 bg-blue-50/70 dark:border-blue-900 dark:bg-blue-950/30">
            <History className="size-4 text-blue-600" />

            <AlertDescription className="text-xs leading-5 text-blue-800 dark:text-blue-300">
              The previous and new names will be stored in the human-review
              audit history.
            </AlertDescription>
          </Alert>
        </div>

        <DialogFooter className="border-t bg-muted/10 px-5 py-4 sm:px-6">
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground">
              Evidence links remain unchanged.
            </p>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={isSaving}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={isSaving || !isValid || !hasChanged}
                className="min-w-32 shadow-sm"
              >
                {isSaving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <PencilLine className="size-4" />
                )}

                {isSaving ? "Saving…" : "Save name"}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
