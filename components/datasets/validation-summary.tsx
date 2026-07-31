import { AlertCircle, CheckCircle2, FileSpreadsheet } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import type { CsvParseResult } from "@/lib/csv/types";

type ValidationSummaryProps = {
  result: CsvParseResult;
};

export function ValidationSummary({ result }: ValidationSummaryProps) {
  const totalErrors = result.invalidRows.length + result.parserErrors.length;

  if (result.isValid) {
    return (
      <Alert>
        <CheckCircle2 className="size-4" />
        <AlertTitle>CSV is ready</AlertTitle>
        <AlertDescription>
          {result.validRows.length} feedback items passed validation.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-3">
      <Alert variant="destructive">
        <AlertCircle className="size-4" />
        <AlertTitle>Validation failed</AlertTitle>
        <AlertDescription>
          Resolve {totalErrors} validation{" "}
          {totalErrors === 1 ? "error" : "errors"} before uploading.
        </AlertDescription>
      </Alert>

      <div className="grid gap-3 sm:grid-cols-3">
        <SummaryItem
          label="Total rows"
          value={result.totalRows}
          icon={FileSpreadsheet}
        />

        <SummaryItem
          label="Valid rows"
          value={result.validRows.length}
          icon={CheckCircle2}
        />

        <SummaryItem label="Errors" value={totalErrors} icon={AlertCircle} />
      </div>
    </div>
  );
}

type SummaryItemProps = {
  label: string;
  value: number;
  icon: React.ComponentType<{
    className?: string;
  }>;
};

function SummaryItem({ label, value, icon: Icon }: SummaryItemProps) {
  return (
    <div className="rounded-lg border p-3">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Icon className="size-4" />
        {label}
      </div>

      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}
