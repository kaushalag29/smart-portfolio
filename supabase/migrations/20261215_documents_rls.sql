-- Applied to the MyPortfolio project on 2026-12-15 (run in the SQL editor).
-- The website (publishable key = anon role) can only read the chatbot's
-- documents; only the secret key (service_role, ingestion script) can write.
alter table public.documents enable row level security;
create policy "public read" on public.documents for select to anon, authenticated using (true);
revoke insert, update, delete on public.documents from anon, authenticated;

-- Pin the search path of the vector search function (Supabase security lint 0011).
alter function public.match_documents(vector, jsonb, integer) set search_path = public;

-- The ivfflat index (100 lists) skipped relevant rows on a ~70-row table;
-- an exact scan is fast at this size. Add an HNSW index if the table grows large.
drop index if exists public.documents_embedding_idx;
