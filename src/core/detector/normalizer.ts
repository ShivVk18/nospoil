/**
 * Text normalization utilities for deterministic local spoiler detection.
 * Normalizes case, Unicode compatibility forms, punctuation, and hashtags
 * without mutating or persisting any user-facing text.
 */

const PUNCTUATION_RE = /[^\p{L}\p{N}\s]+/gu;
const WHITESPACE_RE = /\s+/g;

/**
 * Normalizes text for word-boundary and phrase matching:
 * - NFKC Unicode normalization
 * - Lowercases
 * - Replaces punctuation/symbols (including `:`, `-`, `#`, `@`, quotes) with spaces
 * - Collapses consecutive whitespace
 */
export function normalizeText(input: string): string {
  if (!input) return '';
  return input
    .normalize('NFKC')
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(PUNCTUATION_RE, ' ')
    .replace(WHITESPACE_RE, ' ')
    .trim();
}

/**
 * Produces a spaceless alphanumeric form for hashtag matching
 * (e.g., "Avengers: Doomsday" -> "avengersdoomsday").
 */
export function toCompactToken(input: string): string {
  return normalizeText(input).replace(/\s+/g, '');
}

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'of',
  'in',
  'on',
  'at',
  'to',
  'for',
  'and',
  'or',
  'is',
  'it',
  'by',
  'with',
  'part',
  'season',
  'episode',
  'movie',
  'film',
  'show',
]);

/**
 * Extracts significant individual tokens (>= 4 chars, non-stopword)
 * from a multi-word title or character name for Aggressive combination matching.
 */
export function extractSignificantTokens(phrase: string): string[] {
  const normalized = normalizeText(phrase);
  if (!normalized) return [];
  return normalized
    .split(' ')
    .filter((token) => token.length >= 4 && !STOP_WORDS.has(token));
}
