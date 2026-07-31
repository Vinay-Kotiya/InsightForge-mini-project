"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrainCircuit, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

type RunSynthesisButtonProps = {
  datasetId: string;
  disabled?: boolean;
};

export function RunSynthesisButton({
  datasetId,
  disabled = false,
}: RunSynthesisButtonProps) {
  const router = useRouter();
  const [isRunning, setIsRunning] = useState(false);

  async function handleSynthesis() {
    setIsRunning(true);

    try {
      const response = await fetch(
        `/api/datasets/${datasetId}/synthesize`,
        {
          method: "POST",
        },
      );

      const responseBody = await response.json();

      if (!response.ok) {
        throw new Error(
          responseBody.message ??
            "The synthesis workflow failed.",
        );
      }

      toast.success(
        `${responseBody.data.themeCount} themes generated successfully.`,
      );

      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? error.message
          : "The synthesis workflow failed.",
      );
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <Button
      onClick={handleSynthesis}
      disabled={disabled || isRunning}
    >
      {isRunning ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Synthesizing feedback…
        </>
      ) : (
        <>
          <BrainCircuit className="size-4" />
          Run AI synthesis
        </>
      )}
    </Button>
  );
}