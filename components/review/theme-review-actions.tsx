"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Loader2,
  MoreHorizontal,
  Pencil,
  Scissors,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { ThemeStatus } from "@/lib/generated/prisma/enums";

type ThemeReviewActionsProps = {
  themeId: string;
  status: ThemeStatus;
  onRename: () => void;
  onSplit?: () => void;
};

export function ThemeReviewActions({
  themeId,
  status,
  onRename,
  onSplit,
}: ThemeReviewActionsProps) {
  const router = useRouter();

  const [pendingStatus, setPendingStatus] = useState<
    "APPROVED" | "REJECTED" | null
  >(null);

  const [isRefreshing, startTransition] = useTransition();

  const isPending = pendingStatus !== null || isRefreshing;

  async function updateStatus(nextStatus: "APPROVED" | "REJECTED") {
    setPendingStatus(nextStatus);

    try {
      const response = await fetch(`/api/themes/${themeId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: nextStatus,
        }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message ?? "Unable to update theme status.");
      }

      toast.success(body.message);

      startTransition(() => {
        router.refresh();
      });
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update theme status.",
      );
    } finally {
      setPendingStatus(null);
    }
  }

  if (status === "ARCHIVED") {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant={status === "APPROVED" ? "default" : "outline"}
        disabled={isPending}
        onClick={() => updateStatus("APPROVED")}
      >
        {pendingStatus === "APPROVED" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Check className="size-4" />
        )}

        {status === "APPROVED" ? "Approved" : "Approve"}
      </Button>

      <Button
        type="button"
        size="sm"
        variant={status === "REJECTED" ? "destructive" : "outline"}
        disabled={isPending}
        onClick={() => updateStatus("REJECTED")}
      >
        {pendingStatus === "REJECTED" ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <X className="size-4" />
        )}

        {status === "REJECTED" ? "Rejected" : "Reject"}
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            disabled={isPending}
            aria-label="Theme actions"
          >
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onRename}>
            <Pencil className="size-4" />
            Rename
          </DropdownMenuItem>

          {onSplit && (
            <DropdownMenuItem onClick={onSplit}>
              <Scissors className="size-4" />
              Split theme
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
