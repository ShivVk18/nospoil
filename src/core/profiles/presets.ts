import type { SpoilerProfile } from '../../shared/types';

/**
 * Default protection profiles rely on Automatic Context Discovery from the
 * title alone. Custom keywords/phrases remain optional advanced overrides.
 */
export function createDefaultProfiles(now = Date.now()): SpoilerProfile[] {
  return [
    {
      id: 'avengers-doomsday',
      name: 'Avengers: Doomsday',
      enabled: true,
      titles: [],
      characters: [],
      keywords: [],
      phrases: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'spider-man',
      name: 'Spider-Man',
      enabled: false,
      titles: [],
      characters: [],
      keywords: [],
      phrases: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'one-piece',
      name: 'One Piece',
      enabled: false,
      titles: [],
      characters: [],
      keywords: [],
      phrases: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'stranger-things',
      name: 'Stranger Things',
      enabled: false,
      titles: [],
      characters: [],
      keywords: [],
      phrases: [],
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'ipl-2027',
      name: 'IPL 2027',
      enabled: false,
      titles: [],
      characters: [],
      keywords: [],
      phrases: [],
      createdAt: now,
      updatedAt: now,
    },
  ];
}
