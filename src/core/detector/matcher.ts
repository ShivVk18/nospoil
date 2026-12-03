import { normalizeText, toCompactToken } from './normalizer';

/**
 * Escapes special regex characters in a normalized string.
 */
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Checks whether a normalized term or phrase appears in normalizedText
 * on word boundaries (preventing substring false positives like "ant" in "want").
 */
export function containsTermBoundary(normalizedText: string, rawTerm: string): boolean {
  const normalizedTerm = normalizeText(rawTerm);
  if (!normalizedTerm) return false;

  // Pad with spaces so boundary checks are fast and Unicode-safe
  const paddedText = ` ${normalizedText} `;
  const pattern = new RegExp(` ${escapeRegex(normalizedTerm)} `, 'i');
  return pattern.test(paddedText);
}

/**
 * Checks whether a multi-word term matches as a hashtag/compact token
 * (e.g. "#AvengersDoomsday" matching "Avengers: Doomsday").
 * Only applies to compact tokens of length >= 6 to avoid false positives.
 */
export function containsCompactHashtag(normalizedText: string, rawTerm: string): boolean {
  const normalizedTerm = normalizeText(rawTerm);
  if (!normalizedTerm.includes(' ')) return false;

  const compact = toCompactToken(rawTerm);
  if (compact.length < 6) return false;

  const paddedText = ` ${normalizedText} `;
  return paddedText.includes(` ${compact} `);
}
