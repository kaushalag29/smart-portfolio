// Feature switches. The AI chat stays hidden until the Supabase ingestion review
// (Phase 2) is done. Set NEXT_PUBLIC_CHAT_ENABLED=true to show it again.
export const CHAT_ENABLED = process.env.NEXT_PUBLIC_CHAT_ENABLED === 'true';
