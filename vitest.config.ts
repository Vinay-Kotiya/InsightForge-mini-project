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

    include: ["tests/**/*.test.ts"],

    // setupFiles: ["./tests/setup.integration.ts"],

    exclude: ["tests/integration/**/*.test.ts", "node_modules/**", ".next/**"],

    testTimeout: 30_000,
    hookTimeout: 30_000,

    sequence: {
      concurrent: false,
    },

    fileParallelism: false,
  },
});

// import { fileURLToPath } from "node:url";

// import { defineConfig } from "vitest/config";

// export default defineConfig({
//   resolve: {
//     alias: {
//       "@": fileURLToPath(new URL("./", import.meta.url)),
//     },
//   },

//   // test: {
//   //   environment: "node",
//   //   include: ["tests/**/*.test.ts"],
//   // },
//   test: {
//     environment: "node",
//     globals: true,

//     include: ["tests/**/*.test.ts"],

//     setupFiles: ["./tests/setup.integration.ts"],

//     testTimeout: 30_000,
//     hookTimeout: 30_000,

//     sequence: {
//       concurrent: false,
//     },
//   },
// });
