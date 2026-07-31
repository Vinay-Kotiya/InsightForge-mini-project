"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, FileSpreadsheet, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { CsvPreviewTable } from "@/components/datasets/csv-preview-table";
import { ValidationSummary } from "@/components/datasets/validation-summary";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
import { MAX_CSV_FILE_SIZE_BYTES } from "@/lib/csv/constants";
import { parseFeedbackCsv } from "@/lib/csv/parser";
import type { CsvParseResult } from "@/lib/csv/types";

export function CsvUploadForm() {
  const router = useRouter();

  const [datasetName, setDatasetName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [parseResult, setParseResult] = useState<CsvParseResult | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;

    resetPreview();

    if (!file) {
      setSelectedFile(null);
      return;
    }

    const validationError = validateSelectedFile(file);

    if (validationError) {
      setSelectedFile(null);
      setFileError(validationError);
      event.target.value = "";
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
    } catch (error: unknown) {
      console.error("CSV preview failed", error);
      setFileError("The selected CSV could not be read.");
      setSelectedFile(null);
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

    if (datasetName.trim().length < 3) {
      toast.error("Dataset name must contain at least 3 characters.");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();

      formData.append("name", datasetName.trim());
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

      toast.success("Dataset uploaded successfully.");

      const datasetId = responseBody.data.dataset.id;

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
  }

  function resetPreview() {
    setParseResult(null);
    setFileError(null);
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle>Dataset information</CardTitle>
          <CardDescription>
            Give this feedback collection a recognizable name.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="dataset-name">Dataset name</Label>

            <Input
              id="dataset-name"
              value={datasetName}
              onChange={(event) => setDatasetName(event.target.value)}
              placeholder="July customer feedback"
              maxLength={100}
              disabled={isUploading}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Upload feedback CSV</CardTitle>
          <CardDescription>
            Required columns: feedback_text, source, user_type, product_area and
            date. Rating is optional.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border border-dashed p-6">
            <div className="flex flex-col items-center text-center">
              <FileSpreadsheet className="size-10 text-muted-foreground" />

              <p className="mt-3 font-medium">Select a product-feedback CSV</p>

              <p className="mt-1 text-sm text-muted-foreground">
                Maximum 2 MB and 500 feedback records
              </p>

              <Input
                className="mt-4 max-w-sm"
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                disabled={isParsing || isUploading}
              />
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const link = document.createElement("a");
              link.href = "/samples/product-feedback.csv";
              link.download = "product-feedback.csv";
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
          >
            <Download className="size-4" />
            Download sample CSV
          </Button>

          {selectedFile && (
            <div className="flex items-center justify-between rounded-md border p-3">
              <div>
                <p className="text-sm font-medium">{selectedFile.name}</p>

                <p className="text-xs text-muted-foreground">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={clearFile}
                disabled={isUploading}
                aria-label="Remove selected CSV"
              >
                <X className="size-4" />
              </Button>
            </div>
          )}

          {fileError && (
            <Alert variant="destructive">
              <AlertDescription>{fileError}</AlertDescription>
            </Alert>
          )}

          {isParsing && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Parsing and validating CSV…
            </div>
          )}
        </CardContent>
      </Card>

      {parseResult && (
        <Card>
          <CardHeader>
            <CardTitle>Validation preview</CardTitle>
            <CardDescription>
              Review the normalized data before saving it.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <ValidationSummary result={parseResult} />

            <CsvPreviewTable
              validRows={parseResult.validRows}
              errors={[...parseResult.parserErrors, ...parseResult.invalidRows]}
            />
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={
            isUploading || isParsing || !selectedFile || !parseResult?.isValid
          }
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
      </div>
    </form>
  );
}

function validateSelectedFile(file: File): string | null {
  if (!file.name.toLowerCase().endsWith(".csv")) {
    return "Only .csv files are supported.";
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
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} bytes`;
  }

  return `${(bytes / 1024).toFixed(1)} KB`;
}
