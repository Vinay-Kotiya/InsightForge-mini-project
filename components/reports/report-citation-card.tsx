import { CalendarDays, Star, UserRound } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { ReportCitation } from "@/lib/reports/types";

type ReportCitationCardProps = {
  citation: ReportCitation;
};

export function ReportCitationCard({ citation }: ReportCitationCardProps) {
  return (
    <article className="rounded-xl border bg-background p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{citation.referenceId}</Badge>

        <Badge variant="secondary">{citation.source}</Badge>

        <Badge variant="secondary">{citation.productArea}</Badge>
      </div>

      <blockquote className="mt-4 border-l-2 pl-4 text-sm leading-6">
        “{citation.feedbackText}”
      </blockquote>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <UserRound className="size-3.5" />
          {citation.userType}
        </span>

        <span className="flex items-center gap-1.5">
          <CalendarDays className="size-3.5" />
          {formatDate(citation.feedbackDate)}
        </span>

        {citation.rating !== null && (
          <span className="flex items-center gap-1.5">
            <Star className="size-3.5" />
            {citation.rating}/5
          </span>
        )}
      </div>
    </article>
  );
}

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}
