import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/lib/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL environment variable is required to seed the database.",
  );
}

const adapter = new PrismaPg({
  connectionString,
});

const prisma = new PrismaClient({
  adapter,
});

const historicalThemes = [
  {
    title: "Slow checkout experience",
    description:
      "Users report delays, unnecessary steps, or performance issues while completing checkout.",
    productArea: "checkout",
    noteDate: new Date("2026-01-15"),
  },
  {
    title: "Billing information discoverability",
    description:
      "Users struggle to locate invoices, payment records, subscription details, or billing settings.",
    productArea: "billing",
    noteDate: new Date("2026-02-10"),
  },
  {
    title: "Confusing onboarding flow",
    description:
      "New users report unclear setup instructions and difficulty understanding the first-use workflow.",
    productArea: "onboarding",
    noteDate: new Date("2026-03-05"),
  },
  {
    title: "Notification overload",
    description:
      "Users receive excessive, repetitive, or insufficiently configurable notifications.",
    productArea: "notifications",
    noteDate: new Date("2026-04-12"),
  },
  {
    title: "Limited reporting filters",
    description:
      "Users need more flexible filters and segmentation options in analytics and reporting.",
    productArea: "reporting",
    noteDate: new Date("2026-05-08"),
  },
  {
    title: "Mobile navigation difficulties",
    description:
      "Users report difficulty locating important actions and navigating the product on smaller screens.",
    productArea: "mobile",
    noteDate: new Date("2026-06-18"),
  },
];

async function main(): Promise<void> {
  for (const historicalTheme of historicalThemes) {
    await prisma.historicalTheme.upsert({
      where: {
        id: createHistoricalThemeId(historicalTheme.title),
      },
      update: {
        description: historicalTheme.description,
        productArea: historicalTheme.productArea,
        noteDate: historicalTheme.noteDate,
      },
      create: {
        id: createHistoricalThemeId(historicalTheme.title),
        ...historicalTheme,
      },
    });
  }

  console.log(
    `Successfully seeded ${historicalThemes.length} historical themes.`,
  );
}

function createHistoricalThemeId(title: string): string {
  return `historical-${title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}`;
}

main()
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
