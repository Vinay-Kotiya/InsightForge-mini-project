import type { Prisma } from "@/lib/generated/prisma/client";

export type ReportDetails = Prisma.ReportGetPayload<{
  include: {
    dataset: {
      select: {
        id: true;
        name: true;
        createdAt: true;
      };
    };

    themes: {
      include: {
        feedbackCitations: true;
      };
    };
  };
}>;

export type ReportThemeDetails = ReportDetails["themes"][number];

export type ReportCitation = ReportThemeDetails["feedbackCitations"][number];
