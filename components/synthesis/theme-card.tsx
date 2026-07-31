import { CalendarClock, History, MessageSquareText, Users } from "lucide-react";

import { ThemeStatusBadge } from "@/components/review/theme-status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { ReviewTheme } from "@/lib/review/types";

type ThemeCardProps = {
  theme: ReviewTheme;
  actions?: React.ReactNode;
  compact?: boolean;
};

export function ThemeCard({ theme, actions, compact = false }: ThemeCardProps) {
  const historicalComparison = parseHistoricalComparison(
    theme.historicalComparison,
  );

  return (
    <Card
      className={[
        "overflow-hidden transition-shadow",
        theme.status === "APPROVED" &&
          "border-emerald-200 dark:border-emerald-900",
        theme.status === "REJECTED" &&
          "border-red-200 opacity-80 dark:border-red-900",
        compact ? "shadow-none" : "hover:shadow-md",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <ThemeStatusBadge status={theme.status} />

              <Badge variant="secondary">
                {formatPatternType(theme.patternType)}
              </Badge>

              <Badge variant="outline">
                <MessageSquareText className="size-3.5" />
                {theme.feedbackLinks.length}{" "}
                {theme.feedbackLinks.length === 1 ? "citation" : "citations"}
              </Badge>
            </div>

            <div>
              <h3 className="text-xl font-semibold tracking-tight">
                {theme.name}
              </h3>

              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                {theme.summary}
              </p>
            </div>
          </div>

          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <Separator />

        <div className="grid gap-6 xl:grid-cols-2">
          <section className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Observed problem
            </p>

            <p className="text-sm leading-6">{theme.recurringProblem}</p>
          </section>

          <section className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Proposed problem statement
            </p>

            <p className="text-sm leading-6">
              {theme.proposedProblemStatement}
            </p>
          </section>
        </div>

        {historicalComparison && (
          <section className="rounded-xl border bg-muted/30 p-4">
            <div className="mb-2 flex items-center gap-2">
              <History className="size-4 text-muted-foreground" />

              <p className="text-sm font-medium">Historical comparison</p>
            </div>

            <p className="text-sm leading-6 text-muted-foreground">
              {historicalComparison.summary}
            </p>

            {historicalComparison.relatedHistoricalThemeIds.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                {historicalComparison.relatedHistoricalThemeIds.length} related
                historical{" "}
                {historicalComparison.relatedHistoricalThemeIds.length === 1
                  ? "theme"
                  : "themes"}
              </p>
            )}
          </section>
        )}

        {!compact && (
          <section className="space-y-3">
            <div>
              <p className="font-medium">Supporting feedback</p>

              <p className="text-sm text-muted-foreground">
                Verified feedback records supporting this theme.
              </p>
            </div>

            <div className="grid gap-3">
              {theme.feedbackLinks.map(({ feedbackItem }) => (
                <article
                  key={feedbackItem.id}
                  className="rounded-xl border bg-background p-4"
                >
                  <p className="text-sm leading-6">
                    “{feedbackItem.feedbackText}”
                  </p>

                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {feedbackItem.referenceId}
                    </span>

                    <span>{feedbackItem.source}</span>

                    <span className="flex items-center gap-1">
                      <Users className="size-3" />
                      {feedbackItem.userType}
                    </span>

                    <span className="flex items-center gap-1">
                      <CalendarClock className="size-3" />
                      {formatDate(feedbackItem.feedbackDate)}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </CardContent>
    </Card>
  );
}

function formatPatternType(value: string) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

type HistoricalComparison = {
  relatedHistoricalThemeIds: string[];
  summary: string;
};

function parseHistoricalComparison(
  value: unknown,
): HistoricalComparison | null {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return null;
  }

  const record = value as Record<string, unknown>;

  if (typeof record.summary !== "string") {
    return null;
  }

  const relatedIds = Array.isArray(record.relatedHistoricalThemeIds)
    ? record.relatedHistoricalThemeIds.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  return {
    summary: record.summary,
    relatedHistoricalThemeIds: relatedIds,
  };
}

// import { History, MessageSquareQuote, Target } from "lucide-react";

// import { Badge } from "@/components/ui/badge";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// type FeedbackEvidence = {
//   id: string;
//   referenceId: string;
//   feedbackText: string;
//   source: string;
//   userType: string;
//   productArea: string;
// };

// type ThemeCardProps = {
//   theme: {
//     id: string;
//     name: string;
//     summary: string;
//     recurringProblem: string;
//     proposedProblemStatement: string;
//     patternType: string;
//     status: string;
//     historicalComparison: unknown;
//     feedbackLinks: Array<{
//       feedbackItem: FeedbackEvidence;
//     }>;
//   };
//   actions?: React.ReactNode;
// };

// export function ThemeCard({ theme, actions }: ThemeCardProps) {
//   const historicalComparison = parseHistoricalComparison(
//     theme.historicalComparison,
//   );

//   return (
//     <Card>
//       <CardHeader>
//         <div className="flex flex-wrap items-start justify-between gap-3">
//           <div>
//             <div className="mb-2 flex flex-wrap gap-2">
//               <Badge>{formatEnum(theme.patternType)}</Badge>

//               <Badge variant="secondary">
//                 {theme.feedbackLinks.length} supporting{" "}
//                 {theme.feedbackLinks.length === 1 ? "comment" : "comments"}
//               </Badge>

//               <Badge variant="outline">{formatEnum(theme.status)}</Badge>
//             </div>

//             <CardTitle>{theme.name}</CardTitle>
//           </div>
//           {actions}
//         </div>
//       </CardHeader>

//       <CardContent className="space-y-6">
//         <section>
//           <h3 className="text-sm font-medium">Summary</h3>
//           <p className="mt-1 text-sm text-muted-foreground">{theme.summary}</p>
//         </section>

//         <section>
//           <h3 className="flex items-center gap-2 text-sm font-medium">
//             <Target className="size-4" />
//             Problem statement
//           </h3>

//           <p className="mt-1 text-sm text-muted-foreground">
//             {theme.proposedProblemStatement}
//           </p>
//         </section>

//         {historicalComparison.summary && (
//           <section>
//             <h3 className="flex items-center gap-2 text-sm font-medium">
//               <History className="size-4" />
//               Historical comparison
//             </h3>

//             <p className="mt-1 text-sm text-muted-foreground">
//               {historicalComparison.summary}
//             </p>

//             {historicalComparison.relatedHistoricalThemeIds.length > 0 && (
//               <div className="mt-2 flex flex-wrap gap-2">
//                 {historicalComparison.relatedHistoricalThemeIds.map(
//                   (historicalThemeId) => (
//                     <Badge key={historicalThemeId} variant="outline">
//                       {historicalThemeId}
//                     </Badge>
//                   ),
//                 )}
//               </div>
//             )}
//           </section>
//         )}

//         <section>
//           <h3 className="flex items-center gap-2 text-sm font-medium">
//             <MessageSquareQuote className="size-4" />
//             Supporting feedback
//           </h3>

//           <div className="mt-3 space-y-3">
//             {theme.feedbackLinks.map(({ feedbackItem }) => (
//               <blockquote
//                 key={feedbackItem.id}
//                 className="rounded-md border-l-4 bg-muted/40 p-4"
//               >
//                 <div className="mb-2 flex flex-wrap gap-2">
//                   <Badge variant="secondary">{feedbackItem.referenceId}</Badge>
//                   <Badge variant="outline">{feedbackItem.source}</Badge>
//                   <Badge variant="outline">{feedbackItem.userType}</Badge>
//                   <Badge variant="outline">{feedbackItem.productArea}</Badge>
//                 </div>

//                 <p className="text-sm">{feedbackItem.feedbackText}</p>
//               </blockquote>
//             ))}
//           </div>
//         </section>
//       </CardContent>
//     </Card>
//   );
// }

// function formatEnum(value: string): string {
//   return value
//     .toLowerCase()
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (character) => character.toUpperCase());
// }

// function parseHistoricalComparison(value: unknown): {
//   relatedHistoricalThemeIds: string[];
//   summary: string | null;
// } {
//   if (typeof value !== "object" || value === null || Array.isArray(value)) {
//     return {
//       relatedHistoricalThemeIds: [],
//       summary: null,
//     };
//   }

//   const record = value as Record<string, unknown>;

//   return {
//     relatedHistoricalThemeIds: Array.isArray(record.relatedHistoricalThemeIds)
//       ? record.relatedHistoricalThemeIds.filter(
//           (item): item is string => typeof item === "string",
//         )
//       : [],

//     summary: typeof record.summary === "string" ? record.summary : null,
//   };
// }
