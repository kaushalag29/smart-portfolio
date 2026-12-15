import { createHmac } from "crypto";
import { getReadClient } from "./supabase";

// Limits for the public chat endpoint, in layers:
// 1. checkRateLimit: in-memory, per server instance. A cheap first filter.
// 2. Vercel BotID (route.ts): blocks scripted clients before any model call.
// 3. consumeQuota: durable counters in Supabase, shared by every instance:
//    10/minute and 60/day per visitor, 600/day for the whole site. The
//    numbers live in the consume_chat_quota SQL function.
// 4. The OpenRouter key's daily credit limit: the hard cap on spend.
export const MAX_MESSAGE_CHARS = 500;
export const MAX_HISTORY_MESSAGES = 6;
const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_WINDOW = 10;

const hits = new Map<string, number[]>();

export function clientKey(req: Request): string {
  // On Vercel, x-real-ip is set by the platform from the connecting address.
  const ip =
    req.headers.get("x-real-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  // Store only a keyed hash, never the raw IP. Without the secret salt, a
  // stored hash can't be matched back to an IP by trying every address.
  return createHmac("sha256", rateLimitSalt()).update(ip).digest("hex").slice(0, 32);
}

let warnedNoSalt = false;
function rateLimitSalt(): string {
  const salt = process.env.RATE_LIMIT_SALT;
  if (salt) return salt;
  if (!warnedNoSalt) {
    console.warn("RATE_LIMIT_SALT is not set; visitor hashes are not anonymous");
    warnedNoSalt = true;
  }
  return "portfolio-chat-dev-salt";
}

export type QuotaResult = { allowed: boolean; reason: string | null; retryAfter: number };

/** Counts this request against the durable limits. Fails closed if the check can't run. */
export async function consumeQuota(client: string): Promise<QuotaResult> {
  const { data, error } = await getReadClient().rpc("consume_chat_quota", { p_client: client });
  if (error || !data) {
    console.error("consume_chat_quota failed:", error?.message);
    return { allowed: false, reason: "unavailable", retryAfter: 60 };
  }
  return { allowed: !!data.allowed, reason: data.reason ?? null, retryAfter: Number(data.retry_after) || 0 };
}

/** Returns the seconds to wait if the visitor is over the limit, else 0. */
export function checkRateLimit(key: string, now = Date.now()): number {
  const recent = (hits.get(key) || []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
    hits.set(key, recent);
    return Math.ceil((WINDOW_MS - (now - recent[0])) / 1000);
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (!times.some((t) => now - t < WINDOW_MS)) hits.delete(k);
    }
  }
  return 0;
}

type ChatMessage = { role: string; content: string };

/** Validates and trims the request's messages. Returns an error string if invalid. */
export function sanitizeMessages(raw: unknown): { messages: ChatMessage[] } | { error: string } {
  if (!Array.isArray(raw) || raw.length === 0) {
    return { error: "Invalid request: messages array is required" };
  }
  const messages = raw
    .filter(
      (m): m is ChatMessage =>
        !!m && typeof m === "object" && typeof (m as any).content === "string" &&
        ((m as any).role === "user" || (m as any).role === "assistant"),
    )
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, m.role === "user" ? MAX_MESSAGE_CHARS : 2000) }));

  const last = messages[messages.length - 1];
  if (!last || last.role !== "user" || !last.content.trim()) {
    return { error: "Invalid request: the last message must be a user question" };
  }
  if (raw[raw.length - 1]?.content?.length > MAX_MESSAGE_CHARS) {
    return { error: `Please keep questions under ${MAX_MESSAGE_CHARS} characters.` };
  }
  return { messages };
}
