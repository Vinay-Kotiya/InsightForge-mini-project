import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Database,
  FileCheck2,
  FileText,
  Fingerprint,
  History,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";

import { ReportExportActions } from "@/components/reports/report-export-actions";
import { ReportThemeCard } from "@/components/reports/report-theme-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getReportById } from "@/services/report.service";

type ReportPageProps = {
  params: Promise<{
    reportId: string;
  }>;
};

export async function generateMetadata({
  params,
}: ReportPageProps): Promise<Metadata> {
  const { reportId } = await params;

  const report = await getReportById(reportId);

  return {
    title: report
      ? `${report.title} | InsightForge`
      : "Report not found | InsightForge",

    description: report
      ? `Immutable product-feedback synthesis report for ${report.dataset.name}.`
      : "The requested report could not be found.",
  };
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { reportId } = await params;

  const report = await getReportById(reportId);

  if (!report) {
    notFound();
  }

  return (
    <div className="space-y-8">
      <div className="print-hidden flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit text-muted-foreground hover:text-foreground"
        >
          <Link href="/reports" className="flex gap-1">
            <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
            Back to reports
          </Link>
        </Button>

        <ReportExportActions reportId={report.id} />
      </div>

      <ReportHeader
        report={{
          id: report.id,
          title: report.title,
          status: report.status,
          createdAt: report.createdAt,
          dataset: report.dataset,
          approvedThemeCount: report.approvedThemeCount,
        }}
      />

      <ReportMetrics
        totalFeedbackCount={report.totalFeedbackCount}
        approvedThemeCount={report.approvedThemeCount}
        totalCitationCount={report.totalCitationCount}
        historicalComparisonCount={report.historicalComparisonCount}
      />

      <ReportContents themes={report.themes} />

      <section
        aria-labelledby="reviewed-findings-heading"
        className="space-y-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Reviewed intelligence
            </p>

            <h2
              id="reviewed-findings-heading"
              className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              Approved findings
            </h2>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
              Human-approved theme snapshots with their original supporting
              feedback, pattern classification, and historical context.
            </p>
          </div>

          <Badge
            variant="outline"
            className="w-fit rounded-full bg-background px-3"
          >
            {report.themes.length}{" "}
            {report.themes.length === 1 ? "finding" : "findings"}
          </Badge>
        </div>

        <div className="space-y-7">
          {report.themes.map((theme) => (
            <ReportThemeCard key={theme.id} theme={theme} />
          ))}
        </div>
      </section>

      <ReportProvenance
        reportId={report.id}
        datasetId={report.dataset.id}
        datasetName={report.dataset.name}
        datasetCreatedAt={report.dataset.createdAt}
        reportCreatedAt={report.createdAt}
      />
    </div>
  );
}

type ReportHeaderProps = {
  report: {
    id: string;
    title: string;
    status: string;
    createdAt: Date;
    approvedThemeCount: number;
    dataset: {
      id: string;
      name: string;
      createdAt: Date;
    };
  };
};

function ReportHeader({ report }: ReportHeaderProps) {
  return (
    <header className="print-avoid-break relative overflow-hidden rounded-3xl border bg-card shadow-sm">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-blue-400 to-cyan-400" />

      <div className="absolute right-0 top-0 hidden size-80 translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/8 blur-3xl lg:block print:hidden" />

      <div className="relative p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="gap-1.5 rounded-full">
                <FileCheck2 className="size-3.5" />
                {formatStatus(report.status)}
              </Badge>

              <Badge
                variant="outline"
                className="gap-1.5 rounded-full border-primary/20 bg-primary/5 text-primary"
              >
                <ShieldCheck className="size-3.5" />
                Immutable snapshot
              </Badge>

              <Badge variant="secondary" className="rounded-full">
                {report.approvedThemeCount} approved{" "}
                {report.approvedThemeCount === 1 ? "finding" : "findings"}
              </Badge>
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Product feedback synthesis report
            </p>

            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              {report.title}
            </h1>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
              A human-reviewed synthesis of recurring feedback patterns,
              proposed problem statements, historical comparisons, and verified
              supporting evidence.
            </p>
          </div>

          <div className="grid shrink-0 gap-3 sm:grid-cols-2 lg:w-[340px] lg:grid-cols-1">
            <HeaderMetadata
              icon={Database}
              label="Source dataset"
              value={report.dataset.name}
            />

            <HeaderMetadata
              icon={CalendarDays}
              label="Report created"
              value={formatDate(report.createdAt)}
            />
          </div>
        </div>

        <Separator className="my-7" />

        <div className="flex flex-col gap-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Fingerprint className="size-4" />

            <span className="font-mono">Report ID: {report.id}</span>
          </div>

          <p>
            Snapshot values are independent from later edits to live themes or
            feedback.
          </p>
        </div>
      </div>
    </header>
  );
}

type HeaderMetadataProps = {
  icon: React.ComponentType<{
    className?: string;
  }>;
  label: string;
  value: string;
};

function HeaderMetadata({ icon: Icon, label, value }: HeaderMetadataProps) {
  return (
    <div className="rounded-2xl border bg-background/80 p-4 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <Icon className="size-4 text-primary" />
        {label}
      </div>

      <p className="mt-2 line-clamp-2 text-sm font-semibold leading-6">
        {value}
      </p>
    </div>
  );
}

type ReportMetricsProps = {
  totalFeedbackCount: number;
  approvedThemeCount: number;
  totalCitationCount: number;
  historicalComparisonCount: number;
};

function ReportMetrics({
  totalFeedbackCount,
  approvedThemeCount,
  totalCitationCount,
  historicalComparisonCount,
}: ReportMetricsProps) {
  const items = [
    {
      label: "Feedback analyzed",
      value: totalFeedbackCount,
      description: "Source feedback represented",
      icon: MessageSquareText,
      iconClassName: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
    {
      label: "Approved findings",
      value: approvedThemeCount,
      description: "Human-reviewed themes",
      icon: CheckCircle2,
      iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Citation snapshots",
      value: totalCitationCount,
      description: "Captured evidence records",
      icon: FileText,
      iconClassName: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
    },
    {
      label: "Historical matches",
      value: historicalComparisonCount,
      description: "Themes linked to prior notes",
      icon: History,
      iconClassName: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <section
      aria-label="Report metrics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.label}
            className="group relative overflow-hidden border-border/70 transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-md"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    {item.label}
                  </p>

                  <p className="mt-3 text-3xl font-semibold tracking-tight">
                    {item.value.toLocaleString("en-IN")}
                  </p>

                  <p className="mt-2 text-xs leading-5 text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <div
                  className={[
                    "flex size-11 shrink-0 items-center justify-center rounded-2xl",
                    "transition-transform duration-300 group-hover:scale-105",
                    item.iconClassName,
                  ].join(" ")}
                >
                  <Icon className="size-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </section>
  );
}

type ReportContentsProps = {
  themes: Array<{
    id: string;
    position: number;
    name: string;
    patternType: string;
  }>;
};

function ReportContents({ themes }: ReportContentsProps) {
  if (themes.length === 0) {
    return null;
  }

  return (
    <Card className="print-avoid-break overflow-hidden border-border/70 shadow-sm">
      <CardContent className="p-0">
        <div className="border-b bg-muted/20 p-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FileText className="size-4" />
            </div>

            <div>
              <h2 className="font-semibold">Report contents</h2>

              <p className="mt-0.5 text-xs text-muted-foreground">
                Navigate directly to a reviewed finding.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-px bg-border sm:grid-cols-2">
          {themes.map((theme) => (
            <a
              key={theme.id}
              href={`#theme-${theme.position}`}
              className="group flex items-start gap-3 bg-card p-4 transition-colors hover:bg-primary/5 sm:p-5"
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 font-mono text-xs font-semibold text-primary">
                {theme.position}
              </div>

              <div className="min-w-0">
                <p className="line-clamp-2 text-sm font-medium leading-5 transition-colors group-hover:text-primary">
                  {theme.name}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {formatStatus(theme.patternType)}
                </p>
              </div>
            </a>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

type ReportProvenanceProps = {
  reportId: string;
  datasetId: string;
  datasetName: string;
  datasetCreatedAt: Date;
  reportCreatedAt: Date;
};

function ReportProvenance({
  reportId,
  datasetId,
  datasetName,
  datasetCreatedAt,
  reportCreatedAt,
}: ReportProvenanceProps) {
  return (
    <section className="print-avoid-break rounded-2xl border bg-muted/15 p-5 sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border bg-background text-primary shadow-sm">
          <ShieldCheck className="size-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-semibold">Report provenance</h2>

          <p className="mt-1 max-w-3xl text-sm leading-6 text-muted-foreground">
            This report contains copied theme and citation snapshots created at
            report finalization. It does not read mutable values from the live
            theme relation.
          </p>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2 xl:grid-cols-4">
            <ProvenanceItem label="Report ID" value={reportId} mono />

            <ProvenanceItem label="Dataset" value={datasetName} />

            <ProvenanceItem
              label="Dataset created"
              value={formatDate(datasetCreatedAt)}
            />

            <ProvenanceItem
              label="Snapshot created"
              value={formatDate(reportCreatedAt)}
            />
          </dl>

          <div className="print-hidden mt-5">
            <Button variant="outline" size="sm">
              <Link href={`/datasets/${datasetId}`} className="flex gap-1">
                <Database className="size-4" />
                Open source dataset
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProvenanceItem({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <dt className="text-xs font-medium text-muted-foreground">{label}</dt>

      <dd
        className={[
          "mt-1 break-words font-medium",
          mono ? "font-mono text-xs" : "",
        ].join(" ")}
      >
        {value}
      </dd>
    </div>
  );
}

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function formatStatus(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}
