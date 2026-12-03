import { useCallback, useEffect, useState } from 'react';
import { LEVELS } from '../data/levels';
import { GameSettings, LevelId, ProgressData } from '../types/game';
import { audioManager } from '../utils/audio';
import { loadProgress, resetProgressStorage, saveProgress } from '../utils/storage';

export function useGameProgress() {
  const [progress, setProgress] = useState<ProgressData>(() => loadProgress());

  useEffect(() => {
    audioManager.applySettings(progress.settings);
    saveProgress(progress);
  }, [progress]);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const toggleMute = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      settings: { ...prev.settings, soundEnabled: !prev.settings.soundEnabled },
    }));
  }, []);

  const recordLevelCompletion = useCallback(
    (levelId: LevelId, starsEarned: number, scoreEarned: number) => {
      setProgress((prev) => {
        const levelDef = LEVELS.find((l) => l.id === levelId);
        const completedLevels = prev.completedLevels.includes(levelId)
          ? prev.completedLevels
          : [...prev.completedLevels, levelId];

        const starsByLevel = {
          ...prev.starsByLevel,
          [levelId]: Math.max(prev.starsByLevel[levelId] ?? 0, starsEarned),
        };

        const bestScores = {
          ...prev.bestScores,
          [levelId]: Math.max(prev.bestScores[levelId] ?? 0, scoreEarned),
        };

        const totalScore = Object.values(bestScores).reduce((sum, val) => sum + val, 0);
        const unlockedLevel = Math.max(
          prev.unlockedLevel,
          Math.min(5, levelId + 1)
        ) as LevelId;

        const learnedConceptIds =
          levelDef && !prev.learnedConceptIds.includes(levelDef.journalConceptId)
            ? [...prev.learnedConceptIds, levelDef.journalConceptId]
            : prev.learnedConceptIds;

        return {
          ...prev,
          unlockedLevel,
          completedLevels,
          starsByLevel,
          bestScores,
          totalScore,
          learnedConceptIds,
        };
      });
    },
    []
  );

  const resetAllProgress = useCallback(() => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
  }, []);

  return {
    progress,
    updateSettings,
    toggleMute,
    recordLevelCompletion,
    resetAllProgress,
  };
}
