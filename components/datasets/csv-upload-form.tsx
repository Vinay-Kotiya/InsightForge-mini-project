"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileCheck2,
  FileSpreadsheet,
  Info,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { CsvPreviewTable } from "@/components/datasets/csv-preview-table";
import { ValidationSummary } from "@/components/datasets/validation-summary";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { MAX_CSV_FILE_SIZE_BYTES } from "@/lib/csv/constants";
import { parseFeedbackCsv } from "@/lib/csv/parser";
import type { CsvParseResult } from "@/lib/csv/types";

const MAX_DATASET_NAME_LENGTH = 100;

export function CsvUploadForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [datasetName, setDatasetName] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [parseResult, setParseResult] = useState<CsvParseResult | null>(null);

  const [fileError, setFileError] = useState<string | null>(null);

  const [isParsing, setIsParsing] = useState(false);

  const [isUploading, setIsUploading] = useState(false);

  const [isDragging, setIsDragging] = useState(false);

  const validRowCount = parseResult?.validRows.length ?? 0;

  const invalidRowCount =
    (parseResult?.invalidRows.length ?? 0) +
    (parseResult?.parserErrors.length ?? 0);

  const totalProcessedRows = validRowCount + invalidRowCount;

  const validationPercentage =
    totalProcessedRows === 0
      ? 0
      : Math.round((validRowCount / totalProcessedRows) * 100);

  const canSubmit =
    Boolean(selectedFile) &&
    Boolean(parseResult?.isValid) &&
    datasetName.trim().length >= 3 &&
    !isParsing &&
    !isUploading;

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    await processSelectedFile(file);
  }

  async function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);

    if (isParsing || isUploading) {
      return;
    }

    const file = event.dataTransfer.files?.[0] ?? null;

    await processSelectedFile(file);
  }

  async function processSelectedFile(file: File | null) {
    resetPreview();

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const validationError = validateSelectedFile(file);

    if (validationError) {
      clearFileInput();
      setSelectedFile(null);
      setFileError(validationError);
      return;
    }

    setSelectedFile(file);
    setIsParsing(true);

    try {
      const csvText = await file.text();
      const result = parseFeedbackCsv(csvText);

      setParseResult(result);

      if (!datasetName.trim()) {
        setDatasetName(createDatasetName(file.name));
      }

      if (result.isValid) {
        toast.success(`${result.validRows.length} feedback records validated.`);
      } else {
        toast.warning("The CSV contains validation errors.");
      }
    } catch (error: unknown) {
      console.error("CSV preview failed", error);

      setFileError(
        "The selected CSV could not be read. Verify that it is a valid UTF-8 CSV file.",
      );

      setSelectedFile(null);
      clearFileInput();
    } finally {
      setIsParsing(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedFile || !parseResult?.isValid) {
      toast.error("Select a valid CSV before uploading.");
      return;
    }

    const normalizedName = datasetName.trim();

    if (normalizedName.length < 3) {
      toast.error("Dataset name must contain at least 3 characters.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();

      formData.append("name", normalizedName);

      formData.append("file", selectedFile);

      const response = await fetch("/api/datasets", {
        method: "POST",
        body: formData,
      });

      const responseBody = await response.json();

      if (!response.ok) {
        if (responseBody.validation) {
          setParseResult(responseBody.validation);
        }

        throw new Error(responseBody.message ?? "Dataset upload failed.");
      }

      const datasetId = responseBody.data?.dataset?.id;

      if (typeof datasetId !== "string" || datasetId.length === 0) {
        throw new Error("The dataset was saved without a valid identifier.");
      }

      toast.success("Dataset uploaded successfully.");

      router.push(`/datasets/${datasetId}`);

      router.refresh();
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Dataset upload failed.",
      );
    } finally {
      setIsUploading(false);
    }
  }

  function clearFile() {
    setSelectedFile(null);
    setParseResult(null);
    setFileError(null);
    clearFileInput();
  }

  function clearFileInput() {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function resetPreview() {
    setParseResult(null);
    setFileError(null);
  }

  function openFilePicker() {
    if (!isParsing && !isUploading) {
      fileInputRef.current?.click();
    }
  }

  function downloadSampleCsv() {
    const link = document.createElement("a");

    link.href = "/samples/product-feedback.csv";

    link.download = "product-feedback.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <form className="space-y-8" onSubmit={handleSubmit}>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <Card className="overflow-hidden border-border/70 shadow-sm">
            <CardHeader className="border-b bg-muted/20">
              <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Info className="size-5" />
                </div>

                <div>
                  <CardTitle className="text-lg">Dataset information</CardTitle>

                  <CardDescription className="mt-1">
                    Give this feedback collection a clear, recognizable name.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-2 p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <Label htmlFor="dataset-name">Dataset name</Label>

                <span className="text-xs text-muted-foreground">
                  {datasetName.length}/{MAX_DATASET_NAME_LENGTH}
                </span>
              </div>

              <Input
                id="dataset-name"
                value={datasetName}
                onChange={(event) => setDatasetName(event.target.value)}
                placeholder="July 2026 customer feedback"
                maxLength={MAX_DATASET_NAME_LENGTH}
                disabled={isUploading}
                className="h-11"
              />

              <p className="text-xs leading-5 text-muted-foreground">
                This name will appear on the dashboard, review queue, and
                generated reports.
              </p>
            </CardContent>
          </Card>

          <Card className="overflow-hidden border-border/70 shadow-sm">
            <CardHeader className="border-b bg-muted/20">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <FileSpreadsheet className="size-5" />
                  </div>

                  <div>
                    <CardTitle className="text-lg">
                      Upload feedback CSV
                    </CardTitle>

                    <CardDescription className="mt-1 max-w-2xl">
                      Required columns are feedback_text, source, user_type,
                      product_area, and date. Rating is optional.
                    </CardDescription>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={downloadSampleCsv}
                  disabled={isUploading}
                  className="shrink-0"
                >
                  <Download className="size-4" />
                  Sample CSV
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-5 p-5 sm:p-6">
              <div
                role="button"
                tabIndex={0}
                onClick={openFilePicker}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openFilePicker();
                  }
                }}
                onDragEnter={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(event) => {
                  event.preventDefault();

                  if (event.currentTarget === event.target) {
                    setIsDragging(false);
                  }
                }}
                onDrop={handleDrop}
                className={[
                  "group relative cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed p-8 text-center outline-none",
                  "transition-all duration-300",
                  "focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/10",
                  isDragging
                    ? "scale-[1.01] border-primary bg-primary/8 shadow-md"
                    : "border-border bg-muted/15 hover:border-primary/50 hover:bg-primary/5",
                  isParsing || isUploading
                    ? "pointer-events-none opacity-65"
                    : "",
                ].join(" ")}
              >
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,oklch(0.95_0.025_255),transparent_60%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:bg-[radial-gradient(circle_at_top,oklch(0.26_0.04_255),transparent_60%)]" />

                <div className="relative mx-auto flex size-14 items-center justify-center rounded-2xl border bg-background text-primary shadow-sm transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
                  {isParsing ? (
                    <Loader2 className="size-6 animate-spin" />
                  ) : (
                    <Upload className="size-6" />
                  )}
                </div>

                <h3 className="relative mt-5 font-semibold">
                  {isDragging
                    ? "Drop your CSV here"
                    : "Drag and drop a CSV file"}
                </h3>

                <p className="relative mt-2 text-sm text-muted-foreground">
                  Or click to browse from your device
                </p>

                <div className="relative mt-4 flex flex-wrap justify-center gap-2">
                  <Badge variant="secondary">CSV only</Badge>

                  <Badge variant="secondary">Maximum 2 MB</Badge>

                  <Badge variant="secondary">Up to 500 records</Badge>
                </div>

                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleFileChange}
                  disabled={isParsing || isUploading}
                  className="sr-only"
                  tabIndex={-1}
                />
              </div>

              {selectedFile && (
                <SelectedFileCard
                  file={selectedFile}
                  parseResult={parseResult}
                  isParsing={isParsing}
                  isUploading={isUploading}
                  onRemove={clearFile}
                />
              )}

              {fileError && (
                <Alert variant="destructive">
                  <AlertCircle className="size-4" />

                  <AlertTitle>File could not be accepted</AlertTitle>

                  <AlertDescription>{fileError}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-24 xl:self-start">
          <UploadSummaryCard
            datasetName={datasetName}
            selectedFile={selectedFile}
            parseResult={parseResult}
            isParsing={isParsing}
            isUploading={isUploading}
            validRowCount={validRowCount}
            invalidRowCount={invalidRowCount}
            validationPercentage={validationPercentage}
            canSubmit={canSubmit}
          />
        </aside>
      </div>

      {parseResult && (
        <Card className="overflow-hidden border-border/70 shadow-sm">
          <CardHeader className="border-b bg-muted/20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-3">
                <div
                  className={[
                    "flex size-10 shrink-0 items-center justify-center rounded-xl",
                    parseResult.isValid
                      ? "bg-emerald-500/10 text-emerald-600"
                      : "bg-amber-500/10 text-amber-600",
                  ].join(" ")}
                >
                  {parseResult.isValid ? (
                    <FileCheck2 className="size-5" />
                  ) : (
                    <AlertCircle className="size-5" />
                  )}
                </div>

                <div>
                  <CardTitle className="text-lg">Validation preview</CardTitle>

                  <CardDescription className="mt-1">
                    Review normalized records and detected errors before saving.
                  </CardDescription>
                </div>
              </div>

              <Badge
                variant={parseResult.isValid ? "default" : "secondary"}
                className={
                  parseResult.isValid
                    ? "w-fit bg-emerald-600 text-white hover:bg-emerald-600"
                    : "w-fit"
                }
              >
                {parseResult.isValid ? "Ready to upload" : "Action required"}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-5 sm:p-6">
            <ValidationSummary result={parseResult} />

            <Separator />

            <CsvPreviewTable
              validRows={parseResult.validRows}
              errors={[...parseResult.parserErrors, ...parseResult.invalidRows]}
            />
          </CardContent>
        </Card>
      )}
    </form>
  );
}

type SelectedFileCardProps = {
  file: File;
  parseResult: CsvParseResult | null;
  isParsing: boolean;
  isUploading: boolean;
  onRemove: () => void;
};

function SelectedFileCard({
  file,
  parseResult,
  isParsing,
  isUploading,
  onRemove,
}: SelectedFileCardProps) {
  const isValid = Boolean(parseResult?.isValid);

  return (
    <div className="flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-sm">
      <div
        className={[
          "flex size-11 shrink-0 items-center justify-center rounded-xl",
          isParsing
            ? "bg-blue-500/10 text-blue-600"
            : isValid
              ? "bg-emerald-500/10 text-emerald-600"
              : "bg-muted text-muted-foreground",
        ].join(" ")}
      >
        {isParsing ? (
          <Loader2 className="size-5 animate-spin" />
        ) : isValid ? (
          <CheckCircle2 className="size-5" />
        ) : (
          <FileSpreadsheet className="size-5" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{file.name}</p>

        <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>{formatFileSize(file.size)}</span>

          {parseResult && (
            <span>{parseResult.validRows.length} valid records</span>
          )}
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onRemove}
        disabled={isUploading}
        aria-label="Remove selected CSV"
        className="shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}

type UploadSummaryCardProps = {
  datasetName: string;
  selectedFile: File | null;
  parseResult: CsvParseResult | null;
  isParsing: boolean;
  isUploading: boolean;
  validRowCount: number;
  invalidRowCount: number;
  validationPercentage: number;
  canSubmit: boolean;
};

function UploadSummaryCard({
  datasetName,
  selectedFile,
  parseResult,
  isParsing,
  isUploading,
  validRowCount,
  invalidRowCount,
  validationPercentage,
  canSubmit,
}: UploadSummaryCardProps) {
  return (
    <Card className="overflow-hidden border-border/70 shadow-sm">
      <CardHeader className="border-b bg-muted/20">
        <CardTitle className="text-base">Upload summary</CardTitle>

        <CardDescription>
          Confirm the dataset is ready before saving.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 p-5">
        <SummaryRow
          label="Dataset name"
          value={datasetName.trim() || "Not provided"}
        />

        <SummaryRow
          label="Selected file"
          value={selectedFile?.name ?? "No file selected"}
        />

        <SummaryRow label="Valid records" value={validRowCount.toString()} />

        <SummaryRow
          label="Validation errors"
          value={invalidRowCount.toString()}
          destructive={invalidRowCount > 0}
        />

        {parseResult && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Valid records</span>

              <span className="font-medium">{validationPercentage}%</span>
            </div>

            <Progress
              value={validationPercentage}
              aria-label={`${validationPercentage}% valid records`}
            />
          </div>
        )}

        <Separator />

        <div className="rounded-xl bg-muted/30 p-3 text-xs leading-5 text-muted-foreground">
          {getUploadStatusMessage({
            selectedFile,
            parseResult,
            isParsing,
            datasetName,
          })}
        </div>

        <Button
          type="submit"
          disabled={!canSubmit}
          className="h-11 w-full shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
        >
          {isUploading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving dataset…
            </>
          ) : (
            <>
              <Upload className="size-4" />
              Save dataset
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

type SummaryRowProps = {
  label: string;
  value: string;
  destructive?: boolean;
};

function SummaryRow({ label, value, destructive = false }: SummaryRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-muted-foreground">{label}</span>

      <span
        className={[
          "max-w-40 truncate text-right font-medium",
          destructive ? "text-destructive" : "text-foreground",
        ].join(" ")}
        title={value}
      >
        {value}
      </span>
    </div>
  );
}

function getUploadStatusMessage({
  selectedFile,
  parseResult,
  isParsing,
  datasetName,
}: {
  selectedFile: File | null;
  parseResult: CsvParseResult | null;
  isParsing: boolean;
  datasetName: string;
}) {
  if (isParsing) {
    return "Parsing and validating the selected CSV.";
  }

  if (!selectedFile) {
    return "Select a CSV file to begin validation.";
  }

  if (datasetName.trim().length < 3) {
    return "Provide a dataset name containing at least 3 characters.";
  }

  if (!parseResult) {
    return "Waiting for validation results.";
  }

  if (!parseResult.isValid) {
    return "Resolve the CSV validation errors before saving.";
  }

  return "The dataset is valid and ready to be saved.";
}

function validateSelectedFile(file: File): string | null {
  const validMimeTypes = ["text/csv", "application/vnd.ms-excel", ""];

  if (!file.name.toLowerCase().endsWith(".csv")) {
    return "Only .csv files are supported.";
  }

  if (file.type && !validMimeTypes.includes(file.type)) {
    return "The selected file does not appear to be a CSV.";
  }

  if (file.size === 0) {
    return "The selected file is empty.";
  }

  if (file.size > MAX_CSV_FILE_SIZE_BYTES) {
    return "The selected file exceeds the 2 MB limit.";
  }

  return null;
}

function createDatasetName(fileName: string): string {
  return fileName
    .replace(/\.csv$/i, "")
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase())
    .slice(0, MAX_DATASET_NAME_LENGTH);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} bytes`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
