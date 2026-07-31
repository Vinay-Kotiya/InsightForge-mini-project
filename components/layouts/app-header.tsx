"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Home, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

const routeLabels: Record<string, string> = {
  dashboard: "Dashboard",
  datasets: "Datasets",
  new: "Upload Feedback",
  reports: "Reports",
  "historical-themes": "Historical Themes",
  settings: "Settings",
};

export function AppHeader() {
  const pathname = usePathname();

  const breadcrumbs = createBreadcrumbs(pathname);

  return (
    <header
      data-app-header
      className="sticky top-0 z-30 flex min-h-16 shrink-0 items-center border-b bg-background/85 px-4 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 md:px-6"
    >
      <div className="flex w-full min-w-0 items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <SidebarTrigger className="-ml-1 shrink-0 transition-transform duration-200 hover:scale-105" />

          <Separator orientation="vertical" className="hidden h-5 sm:block" />

          <div className="min-w-0">
            <Breadcrumb>
              <BreadcrumbList className="flex-nowrap">
                <BreadcrumbItem className="hidden sm:flex">
                  <BreadcrumbLink>
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-1.5 transition-colors hover:text-primary"
                    >
                      <Home className="size-3.5" />
                      InsightForge
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>

                {breadcrumbs.length > 0 && (
                  <BreadcrumbSeparator className="hidden sm:block">
                    <ChevronRight className="size-3.5" />
                  </BreadcrumbSeparator>
                )}

                {breadcrumbs.map((breadcrumb, index) => {
                  const isLast = index === breadcrumbs.length - 1;

                  return (
                    <div key={breadcrumb.href} className="contents">
                      <BreadcrumbItem className="min-w-0">
                        {isLast ? (
                          <BreadcrumbPage className="max-w-48 truncate font-medium text-foreground md:max-w-80">
                            {breadcrumb.label}
                          </BreadcrumbPage>
                        ) : (
                          <BreadcrumbLink>
                            <Link
                              href={breadcrumb.href}
                              className="max-w-32 truncate transition-colors hover:text-primary md:max-w-52"
                            >
                              {breadcrumb.label}
                            </Link>
                          </BreadcrumbLink>
                        )}
                      </BreadcrumbItem>

                      {!isLast && (
                        <BreadcrumbSeparator>
                          <ChevronRight className="size-3.5" />
                        </BreadcrumbSeparator>
                      )}
                    </div>
                  );
                })}
              </BreadcrumbList>
            </Breadcrumb>

            <p className="mt-1 hidden truncate text-xs text-muted-foreground md:block">
              Evidence-linked product feedback synthesis
            </p>
          </div>
        </div>

        <Badge
          variant="outline"
          className="shrink-0 gap-1.5 border-primary/20 bg-primary/5 text-primary shadow-sm"
        >
          <Sparkles className="size-3.5" />
          MVP
        </Badge>
      </div>
    </header>
  );
}

type BreadcrumbEntry = {
  label: string;
  href: string;
};

function createBreadcrumbs(pathname: string): BreadcrumbEntry[] {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 1 && segments[0] === "dashboard") {
    return [
      {
        label: "Dashboard",
        href: "/dashboard",
      },
    ];
  }

  return segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;

    return {
      href,
      label: getSegmentLabel(segment, index, segments),
    };
  });
}

function getSegmentLabel(segment: string, index: number, segments: string[]) {
  const knownLabel = routeLabels[segment];

  if (knownLabel) {
    return knownLabel;
  }

  const previousSegment = segments[index - 1];

  if (previousSegment === "datasets") {
    return "Dataset Details";
  }

  if (previousSegment === "reports") {
    return "Report Details";
  }

  return segment
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

// import { Badge } from "@/components/ui/badge";

// export function AppHeader() {
//   return (
//     <header
//       className="flex h-16 items-center justify-between border-b bg-background px-4 md:px-6"
//       data-app-header
//     >
//       <div>
//         <p className="text-sm font-medium">Product Feedback Intelligence</p>
//         <p className="text-xs text-muted-foreground">
//           Evidence-linked AI synthesis
//         </p>
//       </div>

//       <Badge variant="secondary">MVP</Badge>
//     </header>
//   );
// }
