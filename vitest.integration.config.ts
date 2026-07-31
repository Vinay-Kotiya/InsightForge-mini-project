import { fileURLToPath } from "node:url";

import { config } from "dotenv";
import { defineConfig } from "vitest/config";

config({
  path: ".env.test",
  override: true,
  quiet: true,
});

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": projectRoot,

      "server-only": fileURLToPath(
        new URL("./tests/mocks/server-only.ts", import.meta.url),
      ),
    },
  },

  test: {
    environment: "node",

    include: ["tests/integration/**/*.integration.test.ts"],

    setupFiles: ["./tests/setup.integration.ts"],

    /*
     * Database integration tests are slower than unit tests,
     * especially when using a hosted PostgreSQL database.
     */
    testTimeout: 30_000,
    hookTimeout: 30_000,
    teardownTimeout: 30_000,

    /*
     * Prevent multiple test files from mutating the same database
     * simultaneously.
     */
    fileParallelism: false,

    sequence: {
      concurrent: false,
    },

    /*
     * Use only one Vitest worker for this shared test database.
     */
    maxWorkers: 1,
  },
});

// import { fileURLToPath } from "node:url";

// import { config } from "dotenv";
// import { defineConfig } from "vitest/config";

// config({
//   path: ".env.test",
//   override: true,
// });

// const projectRoot = fileURLToPath(new URL(".", import.meta.url));

// export default defineConfig({
//   resolve: {
//     alias: {
//       "@": projectRoot,

//       "server-only": fileURLToPath(
//         new URL("./tests/mocks/server-only.ts", import.meta.url),
//       ),
//     },
//   },

//   test: {
//     environment: "node",

//     include: ["tests/integration/**/*.integration.test.ts"],

//     setupFiles: ["./tests/setup.integration.ts"],

//     fileParallelism: false,

//     sequence: {
//       concurrent: false,
//     },
//   },
// });

// import path from "node:path";
// import { fileURLToPath } from "node:url";
// import { defineConfig } from "vitest/config";

// const rootDirectory = path.dirname(fileURLToPath(import.meta.url));

// export default defineConfig({
//   resolve: {
//     alias: {
//       "@": rootDirectory,

//       "server-only": path.resolve(rootDirectory, "tests/mocks/server-only.ts"),
//     },
//   },

//   test: {
//     environment: "node",
//     globals: true,

//     include: ["tests/integration/**/*.integration.test.ts"],

//     setupFiles: ["./tests/setup.integration.ts"],

//     pool: "forks",

//     maxWorkers: 1,
//     isolate: false,
//     fileParallelism: false,

//     testTimeout: 60_000,
//     hookTimeout: 60_000,

//     sequence: {
//       concurrent: false,
//     },
//   },
// });

// import path from "node:path";
// import { fileURLToPath } from "node:url";
// import { defineConfig } from "vitest/config";

// const rootDirectory = path.dirname(fileURLToPath(import.meta.url));

// export default defineConfig({
//   resolve: {
//     alias: {
//       "@": rootDirectory,

//       "server-only": path.resolve(rootDirectory, "tests/mocks/server-only.ts"),
//     },
//   },

//   test: {
//     environment: "node",
//     globals: true,

//     include: ["tests/integration/**/*.test.ts"],

//     setupFiles: ["./tests/setup.integration.ts"],

//     globalTeardown: "./tests/global-teardown.integration.ts",

//     /*
//      * Prisma and database integration tests should use
//      * child-process forks, not worker threads.
//      */
//     pool: "forks",

//     /*
//      * One test file at a time.
//      */
//     fileParallelism: false,
//     maxWorkers: 1,

//     /*
//      * Avoid creating a separate Prisma pool for each file.
//      */
//     poolOptions: {
//       forks: {
//         singleFork: true,
//       },
//     },

//     testTimeout: 60_000,
//     hookTimeout: 60_000,

//     sequence: {
//       concurrent: false,
//     },
//   },
// });

// import path from "node:path";
// import { fileURLToPath } from "node:url";
// import { defineConfig } from "vitest/config";

// const rootDirectory = path.dirname(fileURLToPath(import.meta.url));

// export default defineConfig({
//   resolve: {
//     alias: {
//       "@": rootDirectory,

//       "server-only": path.resolve(rootDirectory, "tests/mocks/server-only.ts"),
//     },
//   },

//   test: {
//     environment: "node",
//     globals: true,

//     include: ["tests/integration/**/*.test.ts"],

//     setupFiles: ["./tests/setup.integration.ts"],

//     testTimeout: 30_000,
//     hookTimeout: 30_000,

//     fileParallelism: false,

//     sequence: {
//       concurrent: false,
//     },
//   },
// });
