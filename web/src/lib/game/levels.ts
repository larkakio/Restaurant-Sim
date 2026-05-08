import type { RecipeId } from '@/lib/game/types';

export type LevelSpec = {
  code: number;
  title: string;
  teaser: string;
  targetTickets: number;
  shiftSeconds: number;
  recipePool: readonly RecipeId[];
  cookMs: number;
};

/** Level 2 unlocks Synth lane + accelerates pacing per plan guidance. */
export const LEVEL_DEFINITIONS = [
  {
    code: 1,
    title: 'FIRST SHIFT · THAW RUN',
    teaser:
      'Swipe tickets bottom → matching station halo. Prep finishes, sling the plate north to Expedite.',
    targetTickets: 5,
    shiftSeconds: 95,
    recipePool: ['grill', 'greens'] as readonly RecipeId[],
    cookMs: 950,
  },
  {
    code: 2,
    title: 'SECOND SHIFT · SYNTH SPLICE',
    teaser:
      'Synth bar goes live · shorter timer · combos burn brighter if chains stay flawless.',
    targetTickets: 8,
    shiftSeconds: 74,
    recipePool: ['grill', 'greens', 'synth'] as readonly RecipeId[],
    cookMs: 740,
  },
  {
    code: 3,
    title: 'THUNDER SERVICE',
    teaser: 'Chaos plating · keep mistakes under psychic control.',
    targetTickets: 10,
    shiftSeconds: 66,
    recipePool: ['grill', 'greens', 'synth'] as readonly RecipeId[],
    cookMs: 690,
  },
] as const satisfies readonly LevelSpec[];

/** Highest unlocked level index (`0 → level 1`, `1 → level 2`, …). */
export const STORAGE_KEY = 'neonLineDiner.masteredLevel';

export function clampLevelIndex(progress: number) {
  const cap = Math.max(0, LEVEL_DEFINITIONS.length - 1);
  return Math.max(0, Math.min(progress, cap));
}
