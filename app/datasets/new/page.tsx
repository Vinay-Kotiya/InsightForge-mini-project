import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { CsvUploadForm } from "@/components/datasets/csv-upload-form";
// import { AppHeader } from "@/components/layout/app-header";
// import { AppSidebar } from "@/components/layout/app-sidebar";
import { Button } from "@/components/ui/button";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { AppHeader } from "@/components/layouts/app-header";

export const metadata: Metadata = {
  title: "Upload Dataset",
};

export default function NewDatasetPage() {
  return (
    <div className="flex min-h-screen">
      <AppSidebar />

      <div className="min-w-0 flex-1">
        <AppHeader />

        <main className="mx-auto max-w-7xl p-4 md:p-6">
          <Link href="/datasets">
            {" "}
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="size-4" />
              Back to datasets
            </Button>
          </Link>

          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-tight">
              Upload feedback dataset
            </h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Validate and store product feedback before running AI synthesis.
            </p>
          </div>

          <CsvUploadForm />
        </main>
      </div>
    </div>
  );
}
