import {
  CheckCircle2,
  FileCheck2,
  GitMerge,
  History,
  Pencil,
  Scissors,
  XCircle,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReviewActionType } from "@/lib/generated/prisma/enums";
// import { formatReviewEvent } from "@/lib/review/review-event-formatter";
import type { ReviewEventWithTheme } from "@/lib/review/types";
import { formatReviewEvent } from "@/lib/review/review-event-formatter";

type ReviewHistoryProps = {
  events: ReviewEventWithTheme[];
};

export function ReviewHistory({ events }: ReviewHistoryProps) {
  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="flex min-h-40 flex-col items-center justify-center text-center">
          <History className="size-6 text-muted-foreground" />

          <p className="mt-3 font-medium">No review activity yet</p>

          <p className="mt-1 text-sm text-muted-foreground">
            Rename, approve, reject, merge, or split a theme to begin the audit
            log.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <History className="size-5" />
          Review history
        </CardTitle>

        <p className="text-sm text-muted-foreground">
          Immutable audit trail of human review actions.
        </p>
      </CardHeader>

      <CardContent>
        <Accordion className="space-y-2">
          {events.map((event) => {
            const formatted = formatReviewEvent(event);

            const configuration = actionConfiguration[event.action];

            const Icon = configuration.icon;

            return (
              <AccordionItem
                key={event.id}
                value={event.id}
                className="rounded-xl border px-4"
              >
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex min-w-0 flex-1 items-start gap-3 pr-4 text-left">
                    <div
                      className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg ${configuration.iconClassName}`}
                    >
                      <Icon className="size-4" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium">{formatted.title}</p>

                        <Badge
                          variant="outline"
                          className={configuration.badgeClassName}
                        >
                          {formatAction(event.action)}
                        </Badge>
                      </div>

                      <p className="mt-1 truncate text-sm text-muted-foreground">
                        {formatted.description}
                      </p>

                      <time className="mt-1 block text-xs text-muted-foreground">
                        {formatDateTime(event.createdAt)}
                      </time>
                    </div>
                  </div>
                </AccordionTrigger>

                <AccordionContent>
                  <div className="ml-12 space-y-3 pb-3">
                    <p className="text-sm leading-6">{formatted.description}</p>

                    {formatted.details.length > 0 && (
                      <ul className="space-y-1 text-sm text-muted-foreground">
                        {formatted.details.map((detail) => (
                          <li key={detail} className="flex gap-2">
                            <span>•</span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <p className="text-xs text-muted-foreground">
                      Event ID: {event.id}
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      </CardContent>
    </Card>
  );
}

const actionConfiguration = {
  RENAMED: {
    icon: Pencil,
    iconClassName:
      "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
    badgeClassName:
      "border-blue-200 text-blue-700 dark:border-blue-900 dark:text-blue-300",
  },

  APPROVED: {
    icon: CheckCircle2,
    iconClassName:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
    badgeClassName:
      "border-emerald-200 text-emerald-700 dark:border-emerald-900 dark:text-emerald-300",
  },

  REJECTED: {
    icon: XCircle,
    iconClassName: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
    badgeClassName:
      "border-red-200 text-red-700 dark:border-red-900 dark:text-red-300",
  },

  MERGED: {
    icon: GitMerge,
    iconClassName:
      "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
    badgeClassName:
      "border-violet-200 text-violet-700 dark:border-violet-900 dark:text-violet-300",
  },

  SPLIT: {
    icon: Scissors,
    iconClassName:
      "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
    badgeClassName:
      "border-orange-200 text-orange-700 dark:border-orange-900 dark:text-orange-300",
  },

  REPORT_CREATED: {
    icon: FileCheck2,
    iconClassName:
      "bg-cyan-50 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
    badgeClassName:
      "border-cyan-200 text-cyan-700 dark:border-cyan-900 dark:text-cyan-300",
  },

  REPORT_EXPORTED: {
    icon: FileCheck2,
    iconClassName:
      "bg-cyan-50 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
    badgeClassName:
      "border-cyan-200 text-cyan-700 dark:border-cyan-900 dark:text-cyan-300",
  },
} satisfies Record<
  ReviewActionType,
  {
    icon: React.ComponentType<{
      className?: string;
    }>;
    iconClassName: string;
    badgeClassName: string;
  }
>;

function formatAction(value: ReviewActionType) {
  return value
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}
