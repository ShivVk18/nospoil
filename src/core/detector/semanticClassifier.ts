import type {
  DiscoveredContext,
  SensitivityLevel,
  SpoilerCategory,
} from '../../shared/types';
import { containsCompactHashtag, containsTermBoundary } from './matcher';

export interface SemanticProfileScore {
  context: DiscoveredContext;
  category: SpoilerCategory;
  confidence: number;
  matchedEntities: string[];
  reason: string;
}

const SAFE_SIGNALS: readonly string[] = [
  'trailer',
  'teaser',
  'poster',
  'first look',
  'release date',
  'tickets',
  'pre sale',
  'presale',
  'box office',
  'announced',
  'announcement',
  'casting',
  'cast as',
  'confirmed to star',
  'excited for',
  'cant wait',
  'looking forward',
  'hype',
  'hyped',
  'official',
  'promo',
  'interview',
  'no spoilers',
  'spoiler free',
  'rewatching',
  'countdown',
];

const LEAK_SIGNALS: readonly string[] = [
  'leaked',
  'leak',
  'leaks',
  'raw scans',
  'set photo',
  'set photos',
  'set footage',
  'leaked footage',
  'unreleased',
  'script leak',
  'plot leak',
  'full plot',
  'camrip',
  'pirated',
  'datamined',
  'insider scoop',
  'full summary',
  'spoiler thread',
  'concept art leak',
];

const MAJOR_SPOILER_SIGNALS: readonly string[] = [
  'dies',
  'died',
  'death',
  'killed',
  'kills',
  'sacrifices',
  'sacrificed',
  'betrays',
  'betrayed',
  'is actually',
  'turns out to be',
  'true identity',
  'ending explained',
  'final scene',
  'post credit',
  'mid credit',
  'climax',
  'plot twist',
  'resurrected',
  'came back to life',
  'comes back',
  'surprise cameo',
  'secret cameo',
  'won the match',
  'lost the match',
  'won the final',
  'eliminated',
  'defeated',
];

const POTENTIAL_SPOILER_SIGNALS: readonly string[] = [
  'just watched',
  'just saw',
  'walked out of',
  'spoiler',
  'spoilers',
  'spoilers ahead',
  'ending',
  'finale',
  'that scene',
  'that moment',
  'didnt expect',
  'shocked',
  'heartbreaking',
  'twist',
  'episode',
  'chapter',
  'third act',
  'final battle',
  'revealed',
  'reveals',
];

function findHits(normalizedText: string, terms: readonly string[]): string[] {
  const hits: string[] = [];
  for (const term of terms) {
    if (
      containsTermBoundary(normalizedText, term) ||
      containsCompactHashtag(normalizedText, term)
    ) {
      hits.push(term);
    }
  }
  return hits;
}

/**
 * Evaluates a normalized post against a DiscoveredContext using semantic intent
 * signals. Pure mentions of a movie or character without spoiler intent are
 * classified as SAFE.
 */
export function classifyAgainstContext(
  normalizedText: string,
  context: DiscoveredContext,
  sensitivity: SensitivityLevel
): SemanticProfileScore {
  const titleHits = findHits(normalizedText, context.titles);
  const characterHits = findHits(normalizedText, context.characters);
  const franchiseHits = findHits(normalizedText, context.franchiseTerms);
  const plotTermHits = findHits(normalizedText, context.plotTerms);
  const explicitHits = findHits(normalizedText, context.explicitPhrases);

  const matchedEntities = Array.from(
    new Set([...titleHits, ...characterHits, ...franchiseHits, ...plotTermHits, ...explicitHits])
  );

  // 1. No relevance to this entertainment property -> SAFE
  if (matchedEntities.length === 0) {
    return {
      context,
      category: 'SAFE',
      confidence: 0,
      matchedEntities: [],
      reason: '',
    };
  }

  // 2. Explicit user-defined spoiler phrases (rule-based fallback)
  if (explicitHits.length > 0) {
    return {
      context,
      category: 'MAJOR SPOILER',
      confidence: 92,
      matchedEntities,
      reason: `Matched explicit spoiler rule "${explicitHits[0]}" for ${context.profileName}`,
    };
  }

  // Require at least a title, character, or 2+ franchise/plot terms to anchor context
  const hasStrongAnchor =
    titleHits.length > 0 ||
    characterHits.length > 0 ||
    franchiseHits.length + plotTermHits.length >= 2;

  if (!hasStrongAnchor) {
    return {
      context,
      category: 'SAFE',
      confidence: 15,
      matchedEntities,
      reason: `Weak reference without ${context.profileName} context`,
    };
  }

  const safeHits = findHits(normalizedText, SAFE_SIGNALS);
  const leakHits = findHits(normalizedText, LEAK_SIGNALS);
  const majorHits = findHits(normalizedText, MAJOR_SPOILER_SIGNALS);
  const potentialHits = findHits(normalizedText, POTENTIAL_SPOILER_SIGNALS);

  // 3. Safe-guard: trailer/news/hype posts without leak or major plot signals are SAFE
  if (safeHits.length > 0 && leakHits.length === 0 && majorHits.length === 0) {
    return {
      context,
      category: 'SAFE',
      confidence: 12,
      matchedEntities,
      reason: `News/promo discussion ("${safeHits[0]}") — safe`,
    };
  }

  // 4. LEAK classification
  if (leakHits.length > 0) {
    const confidence = Math.min(98, 80 + leakHits.length * 6 + (plotTermHits.length > 0 ? 6 : 0));
    return {
      context,
      category: 'LEAK',
      confidence,
      matchedEntities,
      reason: `Leak indicator ("${leakHits[0]}") about ${matchedEntities[0]}`,
    };
  }

  // 5. MAJOR SPOILER classification
  if (majorHits.length > 0) {
    const confidence = Math.min(
      96,
      76 + majorHits.length * 7 + (characterHits.length > 0 ? 6 : 0)
    );
    return {
      context,
      category: 'MAJOR SPOILER',
      confidence,
      matchedEntities,
      reason: `Major plot revelation ("${majorHits[0]}") involving ${matchedEntities[0]}`,
    };
  }

  // 6. POTENTIAL SPOILER classification
  if (potentialHits.length > 0) {
    // On Low sensitivity, require stronger evidence than a single vague reaction
    if (sensitivity === 'low' && potentialHits.length < 2 && !potentialHits.includes('spoiler')) {
      return {
        context,
        category: 'SAFE',
        confidence: 35,
        matchedEntities,
        reason: 'Ambiguous reference below Low sensitivity threshold',
      };
    }

    const confidence = Math.min(
      84,
      62 + potentialHits.length * 6 + (plotTermHits.length > 0 ? 8 : 0)
    );
    return {
      context,
      category: 'POTENTIAL SPOILER',
      confidence,
      matchedEntities,
      reason: `Potential story reference ("${potentialHits[0]}") for ${context.profileName}`,
    };
  }

  // 7. Aggressive-only: character/title + domain plot term (e.g., "Doctor Doom" + "Battleworld")
  if (
    sensitivity === 'aggressive' &&
    plotTermHits.length > 0 &&
    (titleHits.length > 0 || characterHits.length > 0)
  ) {
    return {
      context,
      category: 'POTENTIAL SPOILER',
      confidence: 60,
      matchedEntities,
      reason: `Plot terminology ("${plotTermHits[0]}") paired with ${matchedEntities[0]}`,
    };
  }

  // 8. Pure mention of movie or character without spoiler intent -> SAFE
  return {
    context,
    category: 'SAFE',
    confidence: 10,
    matchedEntities,
    reason: `General mention of ${matchedEntities[0]} without spoiler intent`,
  };
}
