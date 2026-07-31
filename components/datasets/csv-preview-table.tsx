import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CsvRowError, ValidatedFeedbackRow } from "@/lib/csv/types";

type CsvPreviewTableProps = {
  validRows: ValidatedFeedbackRow[];
  errors: CsvRowError[];
};

export function CsvPreviewTable({ validRows, errors }: CsvPreviewTableProps) {
  return (
    <div className="space-y-6">
      {errors.length > 0 && (
        <section>
          <h3 className="mb-3 font-medium">Validation errors</h3>

          <div className="max-h-72 overflow-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Row</TableHead>
                  <TableHead>Field</TableHead>
                  <TableHead>Error</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {errors.map((error, index) => (
                  <TableRow key={`${error.rowNumber}-${error.field}-${index}`}>
                    <TableCell>{error.rowNumber || "File"}</TableCell>

                    <TableCell>
                      {error.field ? (
                        <Badge variant="outline">{error.field}</Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>

                    <TableCell className="text-destructive">
                      {error.message}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      )}

      {validRows.length > 0 && (
        <section>
          <h3 className="mb-3 font-medium">Valid feedback preview</h3>

          <div className="max-h-115 overflow-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference</TableHead>
                  <TableHead>Feedback</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>User type</TableHead>
                  <TableHead>Product area</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Rating</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {validRows.slice(0, 50).map((row) => (
                  <TableRow key={row.referenceId}>
                    <TableCell>
                      <Badge variant="secondary">{row.referenceId}</Badge>
                    </TableCell>

                    <TableCell className="min-w-72">
                      {row.feedbackText}
                    </TableCell>

                    <TableCell>{row.source}</TableCell>
                    <TableCell>{row.userType}</TableCell>
                    <TableCell>{row.productArea}</TableCell>
                    <TableCell>{row.feedbackDate}</TableCell>
                    <TableCell>{row.rating ?? "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {validRows.length > 50 && (
            <p className="mt-2 text-xs text-muted-foreground">
              Showing the first 50 of {validRows.length} valid rows.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
