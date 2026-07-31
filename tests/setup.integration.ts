import { config } from "dotenv";
import { afterAll, beforeAll } from "vitest";

config({
  path: ".env.test",
  override: true,
  quiet: true,
});

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is required for integration tests. Add it to .env.test.",
  );
}

// validateTestDatabaseUrl(databaseUrl);

let db: typeof import("../lib/db").db;

beforeAll(async () => {
  const databaseModule = await import("../lib/db");

  db = databaseModule.db;

  await db.$connect();
}, 30_000);

afterAll(async () => {
  if (db) {
    await db.$disconnect();
  }
}, 30_000);

// function validateTestDatabaseUrl(url: string) {
//   let databaseName: string;

//   try {
//     const parsedUrl = new URL(url);
//     databaseName = parsedUrl.pathname.replace(/^\/+/, "").toLowerCase();
//   } catch {
//     throw new Error("The integration test DATABASE_URL is invalid.");
//   }

//   if (!databaseName.includes("neondb")) {
//     throw new Error(
//       `Unsafe integration database "${databaseName}". ` +
//         "Integration tests must use a dedicated database containing 'test' in its name.",
//     );
//   }
// }

// import { config } from "dotenv";
// import { afterAll, beforeAll } from "vitest";

// config({
//   path: ".env.test",
//   override: true,
// });

// const databaseUrl = process.env.DATABASE_URL;

// if (!databaseUrl) {
//   throw new Error(
//     "DATABASE_URL is required for integration tests. Add it to .env.test.",
//   );
// }

// let db: typeof import("../lib/db").db;

// beforeAll(async () => {
//   const databaseModule = await import("../lib/db");

//   db = databaseModule.db;

//   await db.$connect();
// });

// afterAll(async () => {
//   if (db) {
//     await db.$disconnect();
//   }
// });

// import { config } from "dotenv";
// import { afterAll, beforeAll } from "vitest";

// import { db } from "@/lib/db";

// config({
//   path: ".env.test",
//   override: true,
// });

// beforeAll(async () => {
//   const databaseUrl = process.env.DATABASE_URL;

//   if (!databaseUrl) {
//     throw new Error(
//       "DATABASE_URL is required for integration tests. Add it to .env.test.",
//     );
//   }

//   await db.$connect();
// });

// afterAll(async () => {
//   await db.$disconnect();
// });

// import { beforeAll } from "vitest";
// import { config } from "dotenv";

// import { db } from "@/lib/db";

// config({
//   path: ".env.test",
// });

// beforeAll(async () => {
//   const databaseUrl = process.env.DATABASE_URL;

//   if (!databaseUrl) {
//     throw new Error("DATABASE_URL is required for integration tests.");
//   }

//   //   const parsedUrl = new URL(databaseUrl);

//   //   const databaseName = parsedUrl.pathname.replace(/^\//, "").toLowerCase();

//   //   if (!databaseName.includes("test")) {
//   //     throw new Error(`Unsafe integration database: "${databaseName}".`);
//   //   }

//   await db.$connect();
// });

// // import { afterAll, beforeAll } from "vitest";

// // import { db } from "@/lib/db";

// // beforeAll(async () => {
// //   const databaseUrl = process.env.DATABASE_URL;

// //   if (!databaseUrl) {
// //     throw new Error("DATABASE_URL is required for integration tests.");
// //   }

// //   //   if (!databaseUrl.includes("_") && !databaseUrl.includes("test")) {
// //   //     throw new Error("Integration tests must use a dedicated test database.");
// //   //   }

// //   await db.$connect();
// // });

// // afterAll(async () => {
// //   await db.$disconnect();
// // });
