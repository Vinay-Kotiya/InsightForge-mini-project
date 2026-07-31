import type { Prisma } from "@/lib/generated/prisma/client";

export type ReviewTheme = Prisma.ThemeGetPayload<{
  include: {
    feedbackLinks: {
      include: {
        feedbackItem: true;
      };
    };
  };
}>;

export type ReviewEventWithTheme = Prisma.ThemeReviewEventGetPayload<{
  include: {
    theme: {
      select: {
        id: true;
        name: true;
      };
    };
  };
}>;
