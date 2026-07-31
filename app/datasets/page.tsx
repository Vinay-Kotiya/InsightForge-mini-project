import type { Metadata } from "next";
import Link from "next/link";
import { FileSpreadsheet, Plus } from "lucide-react";

import { DatasetStatusBadge } from "@/components/datasets/dataset-status-badge";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDatasets } from "@/services/dataset.service";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { AppHeader } from "@/components/layouts/app-header";

export const metadata: Metadata = {
  title: "Datasets",
};

export const dynamic = "force-dynamic";

export default async function DatasetsPage() {
  const datasets = await getDatasets();

  return (
    <div className="flex min-h-screen">
      <AppSidebar />

      <div className="min-w-0 flex-1">
        <AppHeader />

        <main className="p-4 md:p-6">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Datasets
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Upload and manage product-feedback collections.
              </p>
            </div>

            <Link href="/datasets/new">
              <Button>
                <Plus className="size-4" />
                Upload CSV
              </Button>
            </Link>
          </div>

          {datasets.length === 0 ? (
            <EmptyDatasets />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {datasets.map((dataset) => (
                <Link key={dataset.id} href={`/datasets/${dataset.id}`}>
                  <Card className="h-full transition-colors hover:bg-muted/40">
                    <CardHeader>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <CardTitle className="line-clamp-1">
                            {dataset.name}
                          </CardTitle>

                          <CardDescription className="mt-1 line-clamp-1">
                            {dataset.originalFileName}
                          </CardDescription>
                        </div>

                        <DatasetStatusBadge status={dataset.status} />
                      </div>
                    </CardHeader>

                    <CardContent>
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <Metric
                          label="Feedback"
                          value={dataset._count.feedbackItems}
                        />
                        <Metric label="Themes" value={dataset._count.themes} />
                        <Metric
                          label="Reports"
                          value={dataset._count.reports}
                        />
                      </div>

                      <p className="mt-4 text-xs text-muted-foreground">
                        Uploaded{" "}
                        {dataset.createdAt.toLocaleDateString("en-IN", {
                          dateStyle: "medium",
                        })}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function EmptyDatasets() {
  return (
    <Card className="border-dashed">
      <CardContent className="flex min-h-80 flex-col items-center justify-center text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-muted">
          <FileSpreadsheet className="size-6" />
        </div>

        <h2 className="mt-4 font-semibold">No feedback datasets</h2>

        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          Upload a CSV to validate and prepare customer feedback for synthesis.
        </p>

        <Link href="/datasets/new">
          <Button className="mt-5">
            <Plus className="size-4" />
            Upload first CSV
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-muted/60 p-2">
      <p className="font-semibold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
