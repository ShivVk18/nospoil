import { normalizeText } from '../detector/normalizer';
import type { DiscoveredContext, SpoilerProfile } from '../../shared/types';
import { KNOWLEDGE_BASE } from './knowledgeBase';

function dedupeStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of items) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(trimmed);
    }
  }
  return out;
}

/**
 * Generates dynamic title variants for any arbitrary movie, show, game, or event
 * (e.g. "Dune: Messiah" -> ["Dune: Messiah", "Messiah", "Dune"]).
 */
function synthesizeTitleVariants(rawTitle: string): string[] {
  const variants: string[] = [rawTitle.trim()];
  const parts = rawTitle.split(/[:\-–—]/).map((p) => p.trim()).filter(Boolean);
  for (const part of parts) {
    if (part.length >= 4) {
      variants.push(part);
    }
  }
  return dedupeStrings(variants);
}

/**
 * Automatically discovers characters, aliases, franchise context, and plot terms
 * from a profile's name alone, merging any optional advanced user overrides.
 */
export function discoverContextForProfile(profile: SpoilerProfile): DiscoveredContext {
  const normalizedName = normalizeText(profile.name);
  const matchedEntries = KNOWLEDGE_BASE.filter((entry) =>
    entry.matchPatterns.some(
      (pattern) =>
        normalizedName.includes(pattern) || pattern.includes(normalizedName)
    )
  );

  const discoveredTitles: string[] = synthesizeTitleVariants(profile.name);
  const discoveredCharacters: string[] = [];
  const discoveredFranchise: string[] = [];
  const discoveredPlotTerms: string[] = [];

  for (const entry of matchedEntries) {
    discoveredTitles.push(...entry.aliases);
    discoveredCharacters.push(...entry.characters);
    discoveredFranchise.push(...entry.franchiseTerms);
    discoveredPlotTerms.push(...entry.plotTerms);
  }

  return {
    profileId: profile.id,
    profileName: profile.name,
    titles: dedupeStrings([...discoveredTitles, ...profile.titles]),
    characters: dedupeStrings([...discoveredCharacters, ...profile.characters]),
    franchiseTerms: dedupeStrings([...discoveredFranchise, ...profile.keywords]),
    plotTerms: dedupeStrings(discoveredPlotTerms),
    explicitPhrases: dedupeStrings(profile.phrases),
    hasRichContext: matchedEntries.length > 0,
  };
}
