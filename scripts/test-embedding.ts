import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });

import { getVectorStore } from "../src/lib/supabase";
import { getEmbeddings, EMBEDDING_MODEL, EMBEDDING_DIMENSIONS } from "../src/lib/ai";

/**
 * Read-only smoke test: checks the OpenRouter embedding call and searches the
 * live index with the same read-only key the website uses. It writes nothing.
 * Run after `npm run generate`:  npm run test-embedding
 */
const QUESTIONS = [
  "What does Kaushal work on at Amazon Web Services?",
  "Which AI projects has Kaushal built?",
  "What did Kaushal study at Rice University?",
];

async function main() {
  console.log(`Embedding model: ${EMBEDDING_MODEL}`);
  const vector = await getEmbeddings().embedQuery("test");
  if (vector.length !== EMBEDDING_DIMENSIONS) {
    throw new Error(`Expected ${EMBEDDING_DIMENSIONS} dimensions, got ${vector.length}`);
  }
  console.log(`✓ Embedding OK (${vector.length} dimensions)\n`);

  const store = await getVectorStore();
  for (const q of QUESTIONS) {
    const results = await store.similaritySearchWithScore(q, 3);
    console.log(`Q: ${q}`);
    if (results.length === 0) throw new Error("No results: is the index empty?");
    for (const [doc, score] of results) {
      const preview = doc.pageContent.replace(/\s+/g, " ").slice(0, 90);
      console.log(`   ${score.toFixed(3)}  [${doc.metadata?.type ?? "?"}] ${preview}...`);
    }
    console.log();
  }
  console.log("✓ Search OK");
}

main().catch((err) => {
  console.error("✗ Test failed:", err?.message ?? err);
  process.exitCode = 1;
});
