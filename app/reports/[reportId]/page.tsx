import type { Metadata } from "next";

import {
  CalendarDays,
  CheckCircle2,
  FileText,
  GroupIcon,
  History,
  MessageSquareText,
} from "lucide-react";

import { ReportThemeCard } from "@/components/reports/report-theme-card";
import { Badge } from "@/components/ui/badge";

import { Card, CardContent } from "@/components/ui/card";
import { getReportById } from "@/services/report.service";
import { notFound } from "next/navigation";
import { ReportBackButton } from "@/components/reports/report-back-button";
import { ReportExportActions } from "@/components/reports/report-export-actions";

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
  };
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { reportId } = await params;

  const report = await getReportById(reportId);

  if (!report) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-row justify-between w-full">
        <ReportBackButton />
        <ReportExportActions reportId={report.id} />
      </div>

      <header className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <FileText className="size-3.5" />
            Final report
          </Badge>

          <Badge variant="outline">Immutable snapshot</Badge>
        </div>

        <h1 className="mt-5 max-w-4xl text-3xl font-semibold tracking-tight sm:text-4xl">
          {report.title}
        </h1>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <span>
            Dataset:{" "}
            <span className="font-medium text-foreground">
              {report.dataset.name}
            </span>
          </span>

          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4" />
            {formatDate(report.createdAt)}
          </span>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {/* <ReportMetric
          label="Total feedback"
          value={report.totalFeedbackCount}
          icon={MessageSquareText}
        />

        <ReportMetric
          label="Approved themes"
          value={report.approvedThemeCount}
          icon={CheckCircle2}
        />

        <ReportMetric
          label="Report status"
          value={formatStatus(report.status)}
          icon={FileText}
        /> */}
        <ReportMetric
          label="Feedback analyzed"
          value={report.totalFeedbackCount}
          icon={MessageSquareText}
        />

        <ReportMetric
          label="Approved findings"
          value={report.approvedThemeCount}
          icon={CheckCircle2}
        />

        <ReportMetric
          label="Citation snapshots"
          value={report.totalCitationCount}
          icon={GroupIcon}
        />

        <ReportMetric
          label="Historical matches"
          value={report.historicalComparisonCount}
          icon={History}
        />
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Reviewed findings
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Approved theme snapshots with their supporting feedback evidence.
          </p>
        </div>

        <div className="space-y-6">
          {report.themes.map((theme) => (
            <ReportThemeCard key={theme.id} theme={theme} />
          ))}
        </div>
      </section>
    </main>
  );
}

type ReportMetricProps = {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{
    className?: string;
  }>;
};

function ReportMetric({ label, value, icon: Icon }: ReportMetricProps) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">{label}</p>

          <Icon className="size-4 text-muted-foreground" />
        </div>

        <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
      </CardContent>
    </Card>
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

// function formatStatus(value: string) {
//   return value
//     .toLowerCase()
//     .replaceAll("_", " ")
//     .replace(/\b\w/g, (character) => character.toUpperCase());
// }
