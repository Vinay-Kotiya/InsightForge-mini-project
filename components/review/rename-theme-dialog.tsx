"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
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
  const router = useRouter();

  const [name, setName] = useState(currentName);

  const [isSaving, setIsSaving] = useState(false);

  //   useEffect(() => {
  //     if (open) {
  //       setName(currentName);
  //     }
  //   }, [currentName, open]);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setName(currentName);
    }

    onOpenChange(nextOpen);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaving(true);

    try {
      const response = await fetch(`/api/themes/${themeId}/rename`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? "Unable to rename the theme.");
      }

      toast.success("Theme renamed.");
      onOpenChange(false);
      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Unable to rename the theme.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={() => {
        onOpenChange(true);
        handleOpenChange(true);
      }}
    >
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Rename theme</DialogTitle>

            <DialogDescription>
              Change the human-readable theme title. The action will be recorded
              in the review history.
            </DialogDescription>
          </DialogHeader>

          <div className="py-6">
            <Label htmlFor="theme-name">Theme name</Label>

            <Input
              id="theme-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-2"
              minLength={3}
              maxLength={120}
              required
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit" disabled={isSaving || name.trim().length < 3}>
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              Save name
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
