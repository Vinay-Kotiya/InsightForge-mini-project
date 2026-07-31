import "server-only";

import { createOpenAI } from "@ai-sdk/openai";

import { serverEnv } from "@/lib/env";

const openRouterProvider = createOpenAI({
  apiKey: serverEnv.OPENROUTER_API_KEY,

  baseURL: "https://openrouter.ai/api/v1",

  headers: {
    "HTTP-Referer": serverEnv.NEXT_PUBLIC_APP_URL,
    "X-OpenRouter-Title": serverEnv.APP_NAME,
  },
});

/**
 * OpenRouter implements the OpenAI-compatible Chat Completions API.
 *
 * Use `.chat()` explicitly so the AI SDK calls the chat-completions
 * endpoint instead of selecting an OpenAI-specific Responses API.
 */
export const synthesisModel = openRouterProvider.chat(serverEnv.AI_MODEL);

// import "server-only";

// import { createOpenAI } from "@ai-sdk/openai";

// import { serverEnv } from "@/lib/env";

// export const openaiProvider = createOpenAI({
//   apiKey: serverEnv.OPENAI_API_KEY,
// });

// export const synthesisModel = openaiProvider(serverEnv.AI_MODEL);
