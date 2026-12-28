export type TokenPiece = {
  text: string;
  kind: "word" | "subword" | "number" | "punctuation" | "symbol";
};

/**
 * Illustrative token-like segmentation for teaching. This is NOT a provider tokenizer.
 * Real tokenizers use model-specific vocabularies and merge whitespace differently.
 * Use a provider's token-counting endpoint or tokenizer for billing-grade counts.
 */
export function segmentText(text: string): TokenPiece[] {
  const pieces: TokenPiece[] = [];
  const pattern = /(\r?\n|\s+|[A-Za-z]+|[0-9]+|[^\sA-Za-z0-9])/g;
  const matches = text.match(pattern) ?? [];
  for (const raw of matches) {
    if (/^\s+$/.test(raw)) continue;
    if (/^[A-Za-z]+$/.test(raw)) {
      if (raw.length <= 6) {
        pieces.push({ text: raw, kind: "word" });
      } else {
        // Break long words into chunks of roughly four characters, like subword pieces.
        for (let i = 0; i < raw.length; i += 4) {
          pieces.push({ text: raw.slice(i, i + 4), kind: i === 0 ? "word" : "subword" });
        }
      }
    } else if (/^[0-9]+$/.test(raw)) {
      for (let i = 0; i < raw.length; i += 3) {
        pieces.push({ text: raw.slice(i, i + 3), kind: "number" });
      }
    } else if (/^[\p{P}\p{S}]$/u.test(raw)) {
      pieces.push({ text: raw, kind: raw.charCodeAt(0) > 127 ? "symbol" : "punctuation" });
    } else {
      // Non-Latin letters and emoji may take multiple tokens in real tokenizers; approximate conservatively.
      for (const char of Array.from(raw)) pieces.push({ text: char, kind: "symbol" });
    }
  }
  return pieces;
}

export function estimateTokenCount(text: string): number {
  return segmentText(text).length;
}

export function estimateMessageTokens(messages: { role: string; content: string }[]): number {
  // Illustrative overhead. Provider chat formats add their own per-message/tool framing tokens.
  return messages.reduce((sum, message) => sum + estimateTokenCount(message.content) + 4, 0);
}
