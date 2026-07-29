import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [datasetCount, themeCount, reportCount, historicalThemeCount] =
    await Promise.all([
      db.dataset.count(),
      db.theme.count(),
      db.synthesisReport.count(),
      db.historicalTheme.count(),
    ]);

  return (
    <main>
      <p>Datasets: {datasetCount}</p>
      <p>Generated themes: {themeCount}</p>
      <p>Reports: {reportCount}</p>
      <p>Historical themes: {historicalThemeCount}</p>
    </main>
  );
}
