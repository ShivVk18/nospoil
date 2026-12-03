import { discoverContextForProfile } from '../context';
import type {
  DetectionResult,
  InferenceProvider,
  SensitivityLevel,
  SpoilerProfile,
} from '../../shared/types';
import { hashTextSignature } from '../../content/postProcessor';
import { DetectionCache } from './cache';
import { normalizeText } from './normalizer';
import { classifyAgainstContext, type SemanticProfileScore } from './semanticClassifier';

const SAFE_RESULT: DetectionResult = {
  isSpoiler: false,
  category: 'SAFE',
  confidence: 0,
  matchedProfile: null,
  matchedProfiles: [],
  matchedKeywords: [],
  reason: '',
};

const sharedCache = new DetectionCache(1500);

/**
 * Hybrid Intelligent Spoiler Detection Engine:
 * 1. Automatic Context Discovery (title -> characters, aliases, franchise & plot terms)
 * 2. Semantic Intent Classifier (SAFE vs POTENTIAL SPOILER vs MAJOR SPOILER vs LEAK)
 * 3. Rule-based fallback for optional explicit user phrases
 * 4. Confidence-gated decision + bounded hash-keyed LRU cache (no raw text stored)
 */
export function detectSpoilers(
  postText: string,
  profiles: SpoilerProfile[],
  sensitivity: SensitivityLevel
): DetectionResult {
  const normalizedText = normalizeText(postText);
  if (!normalizedText) return SAFE_RESULT;

  const activeProfiles = profiles.filter((p) => p.enabled);
  if (activeProfiles.length === 0) return SAFE_RESULT;

  const textSig = hashTextSignature(normalizedText);
  const cacheKey = sharedCache.buildKey(textSig, activeProfiles, sensitivity);
  const cached = sharedCache.get(cacheKey);
  if (cached) return cached;

  const evaluations: { profile: SpoilerProfile; eval: SemanticProfileScore }[] = [];

  for (const profile of activeProfiles) {
    const context = discoverContextForProfile(profile);
    const result = classifyAgainstContext(normalizedText, context, sensitivity);
    if (result.category !== 'SAFE') {
      evaluations.push({ profile, eval: result });
    }
  }

  if (evaluations.length === 0) {
    sharedCache.set(cacheKey, SAFE_RESULT);
    return SAFE_RESULT;
  }

  evaluations.sort((a, b) => b.eval.confidence - a.eval.confidence);
  const top = evaluations[0];

  const allKeywords = new Set<string>();
  for (const item of evaluations) {
    for (const kw of item.eval.matchedEntities) {
      allKeywords.add(kw);
    }
  }

  const finalResult: DetectionResult = {
    isSpoiler: true,
    category: top.eval.category,
    confidence: top.eval.confidence,
    matchedProfile: top.profile,
    matchedProfiles: evaluations.map((e) => e.profile),
    matchedKeywords: Array.from(allKeywords),
    reason: top.eval.reason,
  };

  sharedCache.set(cacheKey, finalResult);
  return finalResult;
}

/**
 * Modular detector supporting an optional local InferenceProvider
 * (e.g., Transformers.js / WebGPU ONNX) while guaranteeing zero silent external calls.
 */
export class SpoilerDetector {
  private readonly provider?: InferenceProvider;

  constructor(provider?: InferenceProvider) {
    this.provider = provider;
  }

  async analyze(
    postText: string,
    profiles: SpoilerProfile[],
    sensitivity: SensitivityLevel
  ): Promise<DetectionResult> {
    const hybrid = detectSpoilers(postText, profiles, sensitivity);
    if (hybrid.isSpoiler || !this.provider || !this.provider.isLocal) {
      return hybrid;
    }

    const activeContexts = profiles
      .filter((p) => p.enabled)
      .map((p) => discoverContextForProfile(p));

    if (activeContexts.length === 0) return hybrid;

    const providerResult = await this.provider.classify(postText, activeContexts);
    if (!providerResult || providerResult.category === 'SAFE') {
      return hybrid;
    }

    return {
      ...hybrid,
      isSpoiler: true,
      category: providerResult.category,
      confidence: providerResult.confidence,
      reason: providerResult.reason,
    };
  }
}
