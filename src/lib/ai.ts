import { ChatOpenAI, OpenAIEmbeddings } from "@langchain/openai";

// All model calls go through OpenRouter's OpenAI-compatible API, with one
// server-only key (OPENROUTER_API_KEY). Model choices can be changed with
// environment variables, without code changes.
const OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1";

export const CHAT_MODEL = process.env.OPENROUTER_CHAT_MODEL || "anthropic/claude-haiku-5.5";
export const CHAT_FALLBACK_MODEL =
  process.env.OPENROUTER_FALLBACK_MODEL || "deepseek/deepseek-v4.1-flash";

// Changing the embedding model means re-indexing every document: vectors from
// different models can't be compared. The documents table is vector(1536).
export const EMBEDDING_MODEL = process.env.OPENROUTER_EMBEDDING_MODEL || "openai/text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;

function openRouterKey(): string {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY is not set");
  return key;
}

const appHeaders = {
  "HTTP-Referer": "https://kagarwal.vercel.app",
  "X-Title": "Kaushal Agarwal Portfolio",
};

export function getChatModel() {
  return new ChatOpenAI({
    model: CHAT_MODEL,
    apiKey: openRouterKey(),
    streaming: true,
    temperature: 0,
    maxTokens: 800,
    configuration: { baseURL: OPENROUTER_BASE_URL, defaultHeaders: appHeaders },
    modelKwargs: {
      // OpenRouter tries the fallback model if the main one errors or is down.
      models: [CHAT_MODEL, CHAT_FALLBACK_MODEL],
      // Answers come from retrieved context; skip extended thinking for speed.
      reasoning: { enabled: false },
    },
  });
}

export function getEmbeddings() {
  return new OpenAIEmbeddings({
    model: EMBEDDING_MODEL,
    apiKey: openRouterKey(),
    dimensions: EMBEDDING_DIMENSIONS,
    batchSize: 100,
    configuration: { baseURL: OPENROUTER_BASE_URL, defaultHeaders: appHeaders },
  });
}
