import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const rootDirectory = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": rootDirectory,

      "server-only": path.resolve(rootDirectory, "tests/mocks/server-only.ts"),
    },
  },

  test: {
    environment: "node",
    globals: true,

    include: ["tests/integration/**/*.test.ts"],

    setupFiles: ["./tests/setup.integration.ts"],

    pool: "forks",

    maxWorkers: 1,
    isolate: false,
    fileParallelism: false,

    testTimeout: 60_000,
    hookTimeout: 60_000,

    sequence: {
      concurrent: false,
    },
  },
});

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
