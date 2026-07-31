import { beforeAll } from "vitest";

import { db } from "@/lib/db";

beforeAll(async () => {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is required for integration tests.");
  }

  const parsedUrl = new URL(databaseUrl);

  const databaseName = parsedUrl.pathname.replace(/^\//, "").toLowerCase();

  //   if (!databaseName.includes("test")) {
  //     throw new Error(`Unsafe integration database: "${databaseName}".`);
  //   }

  await db.$connect();
});

// import { afterAll, beforeAll } from "vitest";

// import { db } from "@/lib/db";

// beforeAll(async () => {
//   const databaseUrl = process.env.DATABASE_URL;

//   if (!databaseUrl) {
//     throw new Error("DATABASE_URL is required for integration tests.");
//   }

//   //   if (!databaseUrl.includes("_") && !databaseUrl.includes("test")) {
//   //     throw new Error("Integration tests must use a dedicated test database.");
//   //   }

//   await db.$connect();
// });

// afterAll(async () => {
//   await db.$disconnect();
// });
