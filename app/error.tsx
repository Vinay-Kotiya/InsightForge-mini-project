"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

type GlobalErrorProps = {
  error: Error & {
    digest?: string;
  };
};

export default function GlobalError({ error }: GlobalErrorProps) {
  const router = useRouter();
  useEffect(() => {
    console.error("Application route error", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="max-w-md text-center">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-red-50 dark:bg-red-950">
          <AlertTriangle className="size-5 text-red-600 dark:text-red-300" />
        </div>

        <h2 className="mt-5 text-xl font-semibold">Something went wrong</h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The page could not be loaded. Your saved datasets, themes, and reports
          were not modified.
        </p>

        <Button className="mt-5" onClick={() => router.refresh()}>
          <RefreshCw className="size-4" />
          Try again
        </Button>
      </div>
    </div>
  );
}
