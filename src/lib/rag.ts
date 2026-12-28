export type RagChunk = {
  id: string;
  docId: string;
  docTitle: string;
  index: number;
  text: string;
  wordCount: number;
};

export type RagDocument = {
  id: string;
  title: string;
  text: string;
};

export type RagHit = RagChunk & {
  score: number;
  vector: number[];
  rank: number;
};

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "but", "by", "can", "could", "did", "do", "does", "for",
  "from", "had", "has", "have", "he", "her", "here", "him", "his", "how", "i", "if", "in", "into", "is", "it",
  "its", "may", "me", "might", "more", "most", "must", "my", "no", "not", "of", "on", "or", "our", "out", "she",
  "should", "so", "some", "such", "than", "that", "the", "their", "them", "then", "there", "these", "they", "this",
  "those", "to", "too", "up", "us", "very", "was", "we", "were", "what", "when", "where", "which", "while", "who",
  "why", "will", "with", "would", "you", "your",
]);

export function lexicalTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^-+|-+$/g, ""))
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
    .map(stem);
}

function stem(word: string): string {
  if (word.length > 5 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 4 && word.endsWith("es")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

/** Split a document into word windows with overlap, preserving sentence boundaries where practical. */
export function chunkText(doc: RagDocument, chunkSizeWords = 45, overlapWords = 10): RagChunk[] {
  const size = Math.max(12, Math.floor(chunkSizeWords));
  const overlap = Math.max(0, Math.min(Math.floor(overlapWords), size - 1));
  const words = doc.text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const chunks: RagChunk[] = [];
  let start = 0;
  let index = 0;
  while (start < words.length) {
    const end = Math.min(words.length, start + size);
    const slice = words.slice(start, end);
    chunks.push({
      id: `${doc.id}-c${index + 1}`,
      docId: doc.id,
      docTitle: doc.title,
      index,
      text: slice.join(" "),
      wordCount: slice.length,
    });
    if (end >= words.length) break;
    start = end - overlap;
    index += 1;
    if (index > 5000) break;
  }
  return chunks;
}

function hash32(text: string, seed = 2166136261): number {
  let h = seed >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Simulated hashing vector: a deterministic bag-of-words projection, NOT a neural embedding.
 * It rewards shared vocabulary and cannot recognise synonyms the way a trained embedding model can.
 * The UI labels it clearly as simulated.
 */
export function simulateEmbedding(text: string, dimensions = 64): number[] {
  const vector = new Array<number>(dimensions).fill(0);
  const tokens = lexicalTokens(text);
  for (const token of tokens) {
    const h = hash32(token);
    const index = h % dimensions;
    const sign = (hash32(token, 12345) & 1) === 0 ? 1 : -1;
    vector[index] += sign;
  }
  const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0));
  return norm === 0 ? vector : vector.map((v) => v / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const length = Math.min(a.length, b.length);
  let dot = 0;
  for (let i = 0; i < length; i++) dot += a[i] * b[i];
  return Math.max(0, Math.min(1, dot));
}

export function retrieveChunks(query: string, chunks: RagChunk[], topK: number): RagHit[] {
  const queryVector = simulateEmbedding(query);
  const scored = chunks.map((chunk) => {
    const vector = simulateEmbedding(chunk.text);
    return { ...chunk, vector, score: cosineSimilarity(queryVector, vector), rank: 0 };
  });
  scored.sort((a, b) => b.score - a.score || a.docId.localeCompare(b.docId) || a.index - b.index);
  return scored.slice(0, Math.max(0, Math.floor(topK))).map((hit, i) => ({ ...hit, rank: i + 1 }));
}

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export type RagAnswer = {
  answer: string;
  citations: { marker: number; docTitle: string; chunkId: string; score: number }[];
  abstained: boolean;
  reason: string;
};

/**
 * Extractive, citation-bearing answer built only from retrieved chunks. This is a deterministic
 * stand-in for an LLM generator: it can show how missing or irrelevant context produces weak
 * or abstained answers, without making any external AI call.
 */
export function generateExtractiveAnswer(query: string, hits: RagHit[]): RagAnswer {
  const queryTerms = new Set(lexicalTokens(query));
  if (hits.length === 0) {
    return {
      answer: "I don't have enough relevant evidence in the retrieved context to answer that.",
      citations: [],
      abstained: true,
      reason: "No chunks were retrieved.",
    };
  }
  const topScore = hits[0].score;
  const maxScore = 1;
  if (topScore < 0.08) {
    return {
      answer: "I don't have enough relevant evidence in the retrieved context to answer that. Try a more specific query or add a relevant document.",
      citations: [],
      abstained: true,
      reason: `The best retrieved chunk had only ${(topScore * maxScore).toFixed(2)} similarity; below the evidence threshold.`,
    };
  }
  const selected = hits
    .filter((hit) => hit.score >= Math.max(0.08, topScore * 0.6))
    .slice(0, 3);
  const sentences: { text: string; score: number; marker: number; hit: RagHit }[] = [];
  selected.forEach((hit, i) => {
    for (const sentence of splitSentences(hit.text)) {
      const terms = lexicalTokens(sentence);
      const overlap = terms.filter((t) => queryTerms.has(t)).length;
      const score = overlap / Math.max(1, Math.sqrt(terms.length));
      sentences.push({ text: sentence, score, marker: i + 1, hit });
    }
  });
  sentences.sort((a, b) => b.score - a.score);
  const best = sentences.filter((s) => s.score > 0).slice(0, 3);
  if (best.length === 0) {
    return {
      answer: "The retrieved passages do not contain enough overlap with your question to support an answer. I won't guess.",
      citations: [],
      abstained: true,
      reason: "Chunks were retrieved, but none contained supporting terms for the question.",
    };
  }
  const lines = best.map((s) => `${s.text} [${s.marker}]`);
  const usedMarkers = [...new Set(best.map((s) => s.marker))];
  const citations = usedMarkers.map((marker) => {
    const hit = selected[marker - 1];
    return { marker, docTitle: hit.docTitle, chunkId: hit.id, score: hit.score };
  });
  return {
    answer: `${lines.join(" ")}\n\nGrounded only in the retrieved passages above (simulated extractive answer).`,
    citations,
    abstained: false,
    reason: "Answer assembled from the retrieved sentences with highest query-term overlap.",
  };
}

export const RAG_DEMO_DOCUMENTS: RagDocument[] = [
  {
    id: "handbook-returns",
    title: "Customer Returns Handbook",
    text: "Standard customers may return unopened items within 30 days of delivery for a full refund. Opened items can be returned within 14 days and are subject to a 15 percent restocking fee, unless the item arrived damaged or defective. Damaged items must be reported within 48 hours of delivery with a photo attached to the return request. Refunds are issued to the original payment method after the warehouse inspects the item. Inspection normally takes two business days after the parcel is received. Original shipping fees are refunded only when the return is caused by our error. Final-sale items and digital downloads are not eligible for return.",
  },
  {
    id: "handbook-shipping",
    title: "Shipping and Delivery Policy",
    text: "Orders placed before 2 p.m. local warehouse time on a business day are usually dispatched the same day. Standard delivery takes three to five business days. Express delivery takes one to two business days and costs an additional fee shown at checkout. We do not deliver to PO boxes for orders over 500 dollars. Once a parcel leaves our warehouse, the carrier controls delivery updates. If tracking has not changed for five business days, contact support to open a carrier trace. Lost parcels are replaced or refunded after the carrier trace closes.",
  },
  {
    id: "handbook-warranty",
    title: "Electronics Warranty Guide",
    text: "Electronic devices include a 12-month limited warranty covering manufacturing defects. The warranty does not cover accidental damage, liquid damage, normal battery wear, or repairs performed by an unauthorised service centre. To make a warranty claim, provide the order number, serial number, and a description of the fault. Support may ask for a short video demonstrating the issue. Approved claims are repaired, replaced with an equivalent model, or refunded if repair and replacement are not possible. Warranty coverage is separate from the 30-day return window.",
  },
];
