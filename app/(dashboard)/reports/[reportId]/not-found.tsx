import Link from "next/link";
import { FileQuestion } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ReportNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="max-w-md text-center">
        <FileQuestion className="mx-auto size-10 text-muted-foreground" />

        <h1 className="mt-5 text-2xl font-semibold">Report not found</h1>

        <p className="mt-2 text-sm text-muted-foreground">
          This report may have been removed or the link may be incorrect.
        </p>

        <Button className="mt-5">
          <Link href="/reports">Return to reports</Link>
        </Button>
      </div>
    </div>
  );
}
