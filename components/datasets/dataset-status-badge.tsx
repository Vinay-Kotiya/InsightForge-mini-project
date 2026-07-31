import { Badge } from "@/components/ui/badge";
import type { DatasetStatus } from "@/lib/generated/prisma/enums";

type DatasetStatusBadgeProps = {
  status: DatasetStatus;
};

export function DatasetStatusBadge({ status }: DatasetStatusBadgeProps) {
  const label = status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());

  if (status === "FAILED") {
    return <Badge variant="destructive">{label}</Badge>;
  }

  if (status === "COMPLETED" || status === "READY") {
    return <Badge>{label}</Badge>;
  }

  return <Badge variant="secondary">{label}</Badge>;
}
