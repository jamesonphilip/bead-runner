import type { LevelConfig } from '../data/levels';

/** Best score per level id. */
export type LevelScores = Record<string, number>;

/** Record a finished run, keeping the higher score when the level was already played. */
export function recordScore(scores: LevelScores, levelId: string, score: number): LevelScores {
  const best = scores[levelId];
  if (best !== undefined && best >= score) return scores;
  return { ...scores, [levelId]: score };
}

/** The first level is always open. Each later one opens once the level before it is passed. */
export function isLevelUnlocked(levels: LevelConfig[], scores: LevelScores, index: number): boolean {
  if (index === 0) return true;
  const prev = levels[index - 1];
  return (scores[prev.id] ?? 0) >= prev.passingScore;
}
