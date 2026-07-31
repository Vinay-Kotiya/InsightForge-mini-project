import { Archive, CheckCircle2, Clock3, XCircle } from "lucide-react";

import type { ThemeStatus } from "@/lib/generated/prisma/enums";
import { Badge } from "@/components/ui/badge";

type ThemeStatusBadgeProps = {
  status: ThemeStatus;
};

const statusConfiguration = {
  GENERATED: {
    label: "Pending review",
    icon: Clock3,
    className:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  },

  APPROVED: {
    label: "Approved",
    icon: CheckCircle2,
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  },

  REJECTED: {
    label: "Rejected",
    icon: XCircle,
    className:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  },

  ARCHIVED: {
    label: "Archived",
    icon: Archive,
    className: "border-muted bg-muted text-muted-foreground",
  },
} satisfies Record<
  ThemeStatus,
  {
    label: string;
    icon: React.ComponentType<{
      className?: string;
    }>;
    className: string;
  }
>;

export function ThemeStatusBadge({ status }: ThemeStatusBadgeProps) {
  const configuration = statusConfiguration[status];

  const Icon = configuration.icon;

  return (
    <Badge variant="outline" className={configuration.className}>
      <Icon className="size-3.5" />
      {configuration.label}
    </Badge>
  );
}
