"use client";

import { File, FileJson, Printer } from "lucide-react";

import { Button } from "@/components/ui/button";

type ReportExportActionsProps = {
  reportId: string;
};

export function ReportExportActions({ reportId }: ReportExportActionsProps) {
  function handlePrint() {
    recordExport("PRINT");
    window.print();
  }

  function handleJsonExport() {
    recordExport("JSON");
    window.location.assign(`/api/reports/${reportId}/export/json`);
    // window.location.href = `/api/reports/${reportId}/export/json`;
  }

  function handleCitationExport() {
    recordExport("CSV");
    window.location.assign(`/api/reports/${reportId}/export/citations`);
    // window.location.href = `/api/reports/${reportId}/export/citations`;
  }

  async function recordExport(format: "PRINT" | "JSON" | "CSV") {
    await fetch(`/api/reports/${reportId}/export-event`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ format }),
    });
  }
  return (
    <div className="flex flex-wrap gap-2 print:hidden">
      <Button type="button" variant="outline" onClick={handleJsonExport}>
        <FileJson className="size-4" />
        Export JSON
      </Button>
      <Button type="button" variant="outline" onClick={handleCitationExport}>
        <File className="size-4" />
        Export CSV
      </Button>

      <Button type="button" onClick={handlePrint}>
        <Printer className="size-4" />
        Print or save PDF
      </Button>
    </div>
  );
}
