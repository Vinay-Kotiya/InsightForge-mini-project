import Link from "next/link";
import { FileSearch, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyReports() {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/10 px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-muted">
        <FileSearch className="size-6 text-muted-foreground" />
      </div>

      <h2 className="mt-5 text-xl font-semibold">No reviewed reports yet</h2>

      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        Upload feedback, run synthesis, complete human review, and approve at
        least one theme before creating a final report.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button variant="outline">
          <Link href="/datasets">View datasets</Link>
        </Button>

        <Button>
          <Link href="/datasets/new">
            <Upload className="size-4" />
            Upload CSV
          </Link>
        </Button>
      </div>
    </div>
  );
}
