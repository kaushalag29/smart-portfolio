import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { getEmbeddings } from "./ai";

export const DOCUMENTS_TABLE = "documents";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

// Read-only client for the website. The publishable key (sb_publishable_...)
// acts as the anon role, which row-level security on `documents` limits to
// SELECT: it cannot insert, update or delete.
let readClient: SupabaseClient | null = null;
export function getReadClient(): SupabaseClient {
  if (!readClient) {
    readClient = createClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_PUBLISHABLE_KEY"), {
      auth: { persistSession: false },
    });
  }
  return readClient;
}

// Write client for the ingestion script only. The secret key (sb_secret_...)
// acts as the service_role and bypasses row-level security, so it must stay in
// .env.local and never go to Vercel. Supabase rejects it from a browser.
export function getAdminClient(): SupabaseClient {
  return createClient(requireEnv("SUPABASE_URL"), requireEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false },
  });
}

export async function getVectorStore() {
  return new SupabaseVectorStore(getEmbeddings(), {
    client: getReadClient(),
    tableName: DOCUMENTS_TABLE,
    queryName: "match_documents",
    filter: {},
  });
}
