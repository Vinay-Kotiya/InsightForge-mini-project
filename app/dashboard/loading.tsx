import { AppHeader } from "@/components/layouts/app-header";
import { AppSidebar } from "@/components/layouts/app-sidebar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="flex min-h-screen bg-muted/20">
      <AppSidebar />

      <div className="min-w-0 flex-1">
        <AppHeader />

        <main
          className="mx-auto w-full max-w-[1600px] space-y-8 p-4 md:p-6 lg:p-8"
          aria-busy="true"
          aria-label="Loading dashboard"
        >
          <DashboardHeaderSkeleton />

          <DashboardMetricsSkeleton />

          <ReviewQueueSkeleton />

          <div className="grid gap-6 xl:grid-cols-2">
            <RecentDatasetsSkeleton />
            <RecentReportsSkeleton />
          </div>
        </main>
      </div>
    </div>
  );
}

function DashboardHeaderSkeleton() {
  return (
    <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-2">
        <Skeleton className="h-8 w-52 sm:w-64" />
        <Skeleton className="h-4 w-full max-w-md" />
      </div>

      <Skeleton className="h-10 w-36" />
    </section>
  );
}

function DashboardMetricsSkeleton() {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <Card key={index}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="size-9 rounded-lg" />
            </div>

            <Skeleton className="mt-5 h-8 w-20" />
            <Skeleton className="mt-3 h-3 w-36" />
          </CardContent>
        </Card>
      ))}
    </section>
  );
}

function ReviewQueueSkeleton() {
  return (
    <Card>
      <CardHeader className="space-y-2">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-4 w-full max-w-md" />
      </CardHeader>

      <CardContent className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full max-w-sm" />
            </div>

            <div className="flex items-center gap-3">
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-9 w-24" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function RecentDatasetsSkeleton() {
  return (
    <DashboardListSkeleton titleWidth="w-40" descriptionWidth="w-64" rows={4} />
  );
}

function RecentReportsSkeleton() {
  return (
    <DashboardListSkeleton titleWidth="w-36" descriptionWidth="w-56" rows={4} />
  );
}

type DashboardListSkeletonProps = {
  titleWidth: string;
  descriptionWidth: string;
  rows: number;
};

function DashboardListSkeleton({
  titleWidth,
  descriptionWidth,
  rows,
}: DashboardListSkeletonProps) {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-2">
        <Skeleton className={`h-6 ${titleWidth}`} />
        <Skeleton className={`h-4 ${descriptionWidth} max-w-full`} />
      </CardHeader>

      <CardContent className="space-y-4">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 border-b pb-4 last:border-b-0 last:pb-0"
          >
            <div className="min-w-0 flex-1 space-y-2">
              <Skeleton className="h-5 w-3/5" />
              <Skeleton className="h-3 w-2/5" />
            </div>

            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
