import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

import { PrismaClient } from "@/lib/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pool: Pool | undefined;
};

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not defined.");
}

const pool =
  globalForPrisma.pool ??
  new Pool({
    connectionString,

    /*
     * Integration tests execute sequentially, so a small pool is enough.
     * Development can use a slightly larger pool.
     */
    max: process.env.NODE_ENV === "test" ? 2 : 10,

    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
  });

const adapter = new PrismaPg(pool);

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.pool = pool;
  globalForPrisma.prisma = db;
}

// import "server-only";

// import { PrismaPg } from "@prisma/adapter-pg";
// import { PrismaClient } from "@/lib/generated/prisma/client";

// const globalForPrisma = globalThis as unknown as {
//   prisma: PrismaClient | undefined;
// };

// const isTest = process.env.NODE_ENV === "test";

// const adapter = new PrismaPg({
//   connectionString: process.env.DATABASE_URL!,

//   /*
//    * Integration tests run sequentially and do not need
//    * a large connection pool.
//    */
//   max: isTest ? 1 : 10,

//   /*
//    * Prisma v7 + pg defaults to a 10-second idle timeout.
//    * Keep test connections alive longer.
//    */
//   idleTimeoutMillis: isTest ? 300_000 : 30_000,

//   /*
//    * Fail clearly if PostgreSQL cannot establish a connection.
//    */
//   connectionTimeoutMillis: 30_000,

//   /*
//    * Helps prevent network infrastructure from silently
//    * dropping an inactive TCP connection.
//    */
//   keepAlive: true,

//   allowExitOnIdle: false,
// });

// export const db =
//   globalForPrisma.prisma ??
//   new PrismaClient({
//     adapter,
//     transactionOptions: {
//       maxWait: 30_000,
//       timeout: 60_000,
//     },
//   });

// if (process.env.NODE_ENV !== "production") {
//   globalForPrisma.prisma = db;
// }

// import "server-only";
// import { PrismaPg } from "@prisma/adapter-pg";

// import { PrismaClient } from "@/lib/generated/prisma/client";

// const globalForPrisma = globalThis as unknown as {
//   prisma: PrismaClient | undefined;
// };

// function createPrismaClient(): PrismaClient {
//   const connectionString = process.env.DATABASE_URL;

//   if (!connectionString) {
//     throw new Error(
//       "DATABASE_URL environment variable is not defined. Add it to your .env file.",
//     );
//   }

//   const adapter = new PrismaPg({
//     connectionString,
//   });

//   return new PrismaClient({
//     adapter,
//     log:
//       process.env.NODE_ENV === "development"
//         ? ["query", "error", "warn"]
//         : ["error"],
//   });
// }

// export const db = globalForPrisma.prisma ?? createPrismaClient();

// if (process.env.NODE_ENV !== "production") {
//   globalForPrisma.prisma = db;
// }
