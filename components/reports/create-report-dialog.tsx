"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileCheck2, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CreateReportDialogProps = {
  datasetId: string;
  datasetName: string;
  canCreateReport: boolean;
  pendingThemeCount: number;
  approvedThemeCount: number;
};

export function CreateReportDialog({
  datasetId,
  datasetName,
  canCreateReport,
  pendingThemeCount,
  approvedThemeCount,
}: CreateReportDialogProps) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const suggestedTitle = useMemo(
    () => createSuggestedReportTitle(datasetName),
    [datasetName],
  );

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setTitle(suggestedTitle);
    }

    // onOpenChange(nextOpen);
  }

  //   useEffect(() => {
  //     if (open) {
  //       setTitle(suggestedTitle);
  //     }
  //   }, [open, suggestedTitle]);

  // async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
  //   event.preventDefault();

  //   const normalizedTitle = title.trim();

  //   if (normalizedTitle.length < 3) {
  //     toast.error("Report title must contain at least 3 characters.");
  //     return;
  //   }

  //   setIsSubmitting(true);

  //   try {
  //     const response = await fetch(`/api/datasets/${datasetId}/reports`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //       },
  //       body: JSON.stringify({
  //         title: normalizedTitle,
  //       }),
  //     });

  //     const body = await response.json();

  //     if (!response.ok) {
  //       throw new Error(body.message ?? "Unable to create the report.");
  //     }

  //     const reportId = body.data?.report?.id;

  //     if (typeof reportId !== "string" || reportId.length === 0) {
  //       throw new Error("The report was created without a valid report ID.");
  //     }

  //     toast.success("Reviewed report created successfully.");

  //     setOpen(false);

  //     router.push(`/reports/${reportId}`);
  //     router.refresh();
  //   } catch (error: unknown) {
  //     toast.error(
  //       error instanceof Error ? error.message : "Unable to create the report.",
  //     );
  //   } finally {
  //     setIsSubmitting(false);
  //   }
  // }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedTitle = title.trim();

    if (normalizedTitle.length < 3) {
      toast.error("Report title must contain at least 3 characters.");
      return;
    }

    if (isSubmitting) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/datasets/${datasetId}/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: normalizedTitle,
        }),
      });

      const contentType = response.headers.get("content-type");

      const body: {
        success?: boolean;
        message?: string;
        code?: string;
        data?: {
          report?: {
            id?: string;
          };
        };
      } = contentType?.includes("application/json")
        ? await response.json()
        : {};

      if (!response.ok) {
        if (response.status === 409) {
          toast.error(
            body.message ??
              "This report cannot be created because of a conflicting dataset state.",
          );
          return;
        }

        if (response.status === 400) {
          toast.error(body.message ?? "The report information is invalid.");
          return;
        }

        if (response.status === 404) {
          toast.error(body.message ?? "The selected dataset was not found.");
          return;
        }

        throw new Error(
          body.message ?? `Unable to create the report (${response.status}).`,
        );
      }

      const reportId = body.data?.report?.id;

      if (typeof reportId !== "string" || reportId.trim().length === 0) {
        throw new Error("The report was created without a valid report ID.");
      }

      toast.success(body.message ?? "Reviewed report created successfully.");

      setOpen(false);

      router.push(`/reports/${reportId}`);
      router.refresh();
    } catch (error: unknown) {
      console.error("Report creation request failed:", error);

      if (error instanceof TypeError) {
        toast.error(
          "Unable to connect to the server. Check your connection and try again.",
        );
        return;
      }

      toast.error(
        error instanceof Error ? error.message : "Unable to create the report.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const disabledReason =
    pendingThemeCount > 0
      ? `${pendingThemeCount} themes still require review.`
      : approvedThemeCount === 0
        ? "Approve at least one theme first."
        : null;

  return (
    <Dialog
      open={open}
      onOpenChange={() => {
        setOpen(true);
        handleOpenChange(true);
      }}
    >
      <DialogTrigger>
        <Button
          type="button"
          disabled={!canCreateReport}
          title={disabledReason ?? undefined}
        >
          <FileCheck2 className="size-4" />
          Create reviewed report
        </Button>
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create reviewed report</DialogTitle>

            <DialogDescription>
              This creates an immutable snapshot containing approved themes and
              their verified citations.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-6">
            <div className="space-y-2">
              <Label htmlFor="report-title">Report title</Label>

              <Input
                id="report-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                minLength={3}
                maxLength={160}
                autoFocus
                required
              />
            </div>

            <div className="rounded-lg border bg-muted/30 p-4 text-sm">
              <p>
                Approved themes:{" "}
                <span className="font-semibold">{approvedThemeCount}</span>
              </p>

              <p className="mt-1 text-muted-foreground">
                Live themes will be copied into report snapshot records.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting || title.trim().length < 3}
            >
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <FileCheck2 className="size-4" />
              )}
              Create report
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function createSuggestedReportTitle(datasetName: string) {
  const monthAndYear = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  return `${datasetName} — Feedback Synthesis Report — ${monthAndYear}`;
}
