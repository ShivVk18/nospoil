import { SPOILER_CONTEXT_TERMS } from '../../shared/constants';
import type {
  DetectionResult,
  LocalClassifier,
  SensitivityLevel,
  SpoilerProfile,
} from '../../shared/types';
import { containsCompactHashtag, containsTermBoundary } from './matcher';
import { extractSignificantTokens, normalizeText } from './normalizer';

interface ProfileEvaluation {
  profile: SpoilerProfile;
  matchedKeywords: string[];
  score: number;
  reason: string;
}

const NO_MATCH: DetectionResult = {
  isSpoiler: false,
  matchedProfile: null,
  matchedProfiles: [],
  matchedKeywords: [],
  score: 0,
  reason: '',
};

function evaluateProfile(
  normalizedText: string,
  profile: SpoilerProfile,
  sensitivity: SensitivityLevel,
  contextHits: string[]
): ProfileEvaluation | null {
  const matchedSet = new Set<string>();
  const reasons: string[] = [];
  let score = 0;

  // 1. Explicit spoiler phrases (highest signal, active in all sensitivity levels)
  for (const phrase of profile.phrases) {
    if (containsTermBoundary(normalizedText, phrase)) {
      matchedSet.add(phrase);
      score += 55;
      reasons.push(`Matched spoiler phrase "${phrase}"`);
    }
  }

  // 2. Custom keywords (active in all sensitivity levels)
  for (const kw of profile.keywords) {
    const direct = containsTermBoundary(normalizedText, kw);
    const compact = sensitivity !== 'low' && containsCompactHashtag(normalizedText, kw);
    if (direct || compact) {
      matchedSet.add(kw);
      score += 40;
      reasons.push(`Matched keyword "${kw}"`);
    }
  }

  // 3. Titles & Characters
  const titleMatches: string[] = [];
  for (const title of profile.titles) {
    const direct = containsTermBoundary(normalizedText, title);
    const compact = sensitivity !== 'low' && containsCompactHashtag(normalizedText, title);
    if (direct || compact) {
      titleMatches.push(title);
    }
  }

  const characterMatches: string[] = [];
  for (const char of profile.characters) {
    const direct = containsTermBoundary(normalizedText, char);
    const compact = sensitivity !== 'low' && containsCompactHashtag(normalizedText, char);
    if (direct || compact) {
      characterMatches.push(char);
    }
  }

  if (sensitivity === 'low') {
    // On Low, multi-word titles/characters count directly; single-word ones only count if paired with another match
    for (const title of titleMatches) {
      if (normalizeText(title).includes(' ') || matchedSet.size > 0) {
        matchedSet.add(title);
        score += 35;
        reasons.push(`Matched title "${title}"`);
      }
    }
    for (const char of characterMatches) {
      if (normalizeText(char).includes(' ') || matchedSet.size > 0) {
        matchedSet.add(char);
        score += 35;
        reasons.push(`Matched character "${char}"`);
      }
    }
  } else if (sensitivity === 'medium') {
    // On Medium: multi-word titles/characters match directly;
    // single-word titles/characters match when paired with another profile match OR a spoiler context term
    const hasContext = contextHits.length > 0;
    for (const title of titleMatches) {
      const isMultiWord = normalizeText(title).includes(' ');
      if (isMultiWord || hasContext || matchedSet.size > 0 || characterMatches.length > 0) {
        matchedSet.add(title);
        score += hasContext ? 45 : 35;
        reasons.push(
          hasContext
            ? `Matched "${title}" with spoiler context ("${contextHits[0]}")`
            : `Matched title "${title}"`
        );
      }
    }
    for (const char of characterMatches) {
      const isMultiWord = normalizeText(char).includes(' ');
      if (isMultiWord || hasContext || matchedSet.size > 0 || titleMatches.length > 0) {
        matchedSet.add(char);
        score += hasContext ? 45 : 35;
        reasons.push(
          hasContext
            ? `Matched "${char}" with spoiler context ("${contextHits[0]}")`
            : `Matched character "${char}"`
        );
      }
    }
  } else {
    // Aggressive: any title or character match triggers, plus 2+ significant sub-tokens across profile
    for (const title of titleMatches) {
      matchedSet.add(title);
      score += 40;
      reasons.push(`Matched title "${title}"`);
    }
    for (const char of characterMatches) {
      matchedSet.add(char);
      score += 40;
      reasons.push(`Matched character "${char}"`);
    }

    if (matchedSet.size === 0) {
      const subTokenPool = new Set<string>();
      for (const item of [...profile.titles, ...profile.characters, ...profile.keywords]) {
        for (const token of extractSignificantTokens(item)) {
          subTokenPool.add(token);
        }
      }

      const matchedSubTokens: string[] = [];
      for (const token of subTokenPool) {
        if (containsTermBoundary(normalizedText, token)) {
          matchedSubTokens.push(token);
        }
      }

      if (matchedSubTokens.length >= 2) {
        for (const t of matchedSubTokens) matchedSet.add(t);
        score += 35 + (matchedSubTokens.length - 2) * 10;
        reasons.push(
          `Matched related keyword combination (${matchedSubTokens.slice(0, 3).join(' + ')})`
        );
      } else if (matchedSubTokens.length === 1 && contextHits.length > 0) {
        matchedSet.add(matchedSubTokens[0]);
        score += 35;
        reasons.push(
          `Matched related term "${matchedSubTokens[0]}" with spoiler context ("${contextHits[0]}")`
        );
      }
    }
  }

  if (matchedSet.size === 0) {
    return null;
  }

  if (contextHits.length > 0) {
    score += 15;
  }

  const clampedScore = Math.min(100, score);
  return {
    profile,
    matchedKeywords: Array.from(matchedSet),
    score: clampedScore,
    reason: reasons[0] ?? `Matched ${profile.name}`,
  };
}

/**
 * Deterministic local keyword & rule-based spoiler detection engine.
 */
export function detectSpoilers(
  postText: string,
  profiles: SpoilerProfile[],
  sensitivity: SensitivityLevel
): DetectionResult {
  const normalizedText = normalizeText(postText);
  if (!normalizedText) return NO_MATCH;

  const activeProfiles = profiles.filter((p) => p.enabled);
  if (activeProfiles.length === 0) return NO_MATCH;

  const contextHits =
    sensitivity === 'low'
      ? []
      : SPOILER_CONTEXT_TERMS.filter((term) => containsTermBoundary(normalizedText, term));

  const evaluations: ProfileEvaluation[] = [];
  for (const profile of activeProfiles) {
    const result = evaluateProfile(normalizedText, profile, sensitivity, contextHits);
    if (result) {
      evaluations.push(result);
    }
  }

  if (evaluations.length === 0) {
    return NO_MATCH;
  }

  evaluations.sort((a, b) => b.score - a.score);
  const top = evaluations[0];

  const allKeywords = new Set<string>();
  for (const ev of evaluations) {
    for (const kw of ev.matchedKeywords) {
      allKeywords.add(kw);
    }
  }

  return {
    isSpoiler: true,
    matchedProfile: top.profile,
    matchedProfiles: evaluations.map((e) => e.profile),
    matchedKeywords: Array.from(allKeywords),
    score: top.score,
    reason: top.reason,
  };
}

/**
 * Modular detector wrapper that can optionally compose a local NLP classifier
 * in the future without altering callers.
 */
export class SpoilerDetector {
  private readonly fallbackClassifier?: LocalClassifier;

  constructor(fallbackClassifier?: LocalClassifier) {
    this.fallbackClassifier = fallbackClassifier;
  }

  async analyze(
    postText: string,
    profiles: SpoilerProfile[],
    sensitivity: SensitivityLevel
  ): Promise<DetectionResult> {
    const deterministic = detectSpoilers(postText, profiles, sensitivity);
    if (deterministic.isSpoiler || !this.fallbackClassifier) {
      return deterministic;
    }
    return this.fallbackClassifier.classify(postText, profiles.filter((p) => p.enabled));
  }
}
