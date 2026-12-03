import { GameSettings, LevelId, ProgressData } from '../types/game';

const STORAGE_KEY = 'gravity_motion_adventure_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  soundEnabled: true,
  musicEnabled: true,
  sfxVolume: 0.75,
  musicVolume: 0.35,
};

export const DEFAULT_PROGRESS: ProgressData = {
  unlockedLevel: 1,
  completedLevels: [],
  starsByLevel: {},
  bestScores: {},
  totalScore: 0,
  learnedConceptIds: [],
  settings: { ...DEFAULT_SETTINGS },
};

export function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, settings: { ...DEFAULT_SETTINGS } };
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    const unlocked = Math.max(1, Math.min(5, Number(parsed.unlockedLevel ?? 1))) as LevelId;
    return {
      unlockedLevel: unlocked,
      completedLevels: Array.isArray(parsed.completedLevels) ? parsed.completedLevels : [],
      starsByLevel: parsed.starsByLevel ?? {},
      bestScores: parsed.bestScores ?? {},
      totalScore: typeof parsed.totalScore === 'number' ? parsed.totalScore : 0,
      learnedConceptIds: Array.isArray(parsed.learnedConceptIds) ? parsed.learnedConceptIds : [],
      settings: {
        soundEnabled: parsed.settings?.soundEnabled ?? true,
        musicEnabled: parsed.settings?.musicEnabled ?? true,
        sfxVolume: parsed.settings?.sfxVolume ?? 0.75,
        musicVolume: parsed.settings?.musicVolume ?? 0.35,
      },
    };
  } catch {
    return { ...DEFAULT_PROGRESS, settings: { ...DEFAULT_SETTINGS } };
  }
}

export function saveProgress(data: ProgressData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

export function resetProgressStorage(): ProgressData {
  const fresh: ProgressData = {
    ...DEFAULT_PROGRESS,
    settings: { ...DEFAULT_SETTINGS },
  };
  saveProgress(fresh);
  return fresh;
}
