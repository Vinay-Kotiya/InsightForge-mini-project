import "server-only";

import { z } from "zod";

const serverEnvironmentSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL is required")
    .refine(
      (value) =>
        value.startsWith("postgresql://") || value.startsWith("postgres://"),
      "DATABASE_URL must be a PostgreSQL connection string",
    ),

  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  AI_PROVIDER: z.literal("openrouter").default("openrouter"),

  AI_MODEL: z
    .string()
    .trim()
    .min(1, "AI_MODEL is required")
    .default("openrouter/free"),

  OPENROUTER_API_KEY: z
    .string()
    .trim()
    .min(1, "OPENROUTER_API_KEY is required"),

  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),

  APP_NAME: z.string().trim().min(1).default("InsightForge"),
});

export const serverEnv = serverEnvironmentSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
  NODE_ENV: process.env.NODE_ENV,

  AI_PROVIDER: process.env.AI_PROVIDER,
  AI_MODEL: process.env.AI_MODEL,
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,

  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  APP_NAME: process.env.APP_NAME,
});

// import "server-only";

// import { z } from "zod";

// const serverEnvironmentSchema = z.object({
//   DATABASE_URL: z
//     .string()
//     .min(1, "DATABASE_URL is required")
//     .refine(
//       (value) =>
//         value.startsWith("postgresql://") || value.startsWith("postgres://"),
//       "DATABASE_URL must be a PostgreSQL connection string",
//     ),

//   NODE_ENV: z
//     .enum(["development", "test", "production"])
//     .default("development"),

//   AI_PROVIDER: z.enum(["openai"]).default("openai"),

//   AI_MODEL: z.string().trim().min(1, "AI_MODEL is required"),

//   OPENAI_API_KEY: z.string().trim().min(1, "OPENAI_API_KEY is required"),
// });

// export const serverEnv = serverEnvironmentSchema.parse({
//   DATABASE_URL: process.env.DATABASE_URL,
//   NODE_ENV: process.env.NODE_ENV,
//   AI_PROVIDER: process.env.AI_PROVIDER,
//   AI_MODEL: process.env.AI_MODEL,
//   OPENAI_API_KEY: process.env.OPENAI_API_KEY,
// });
