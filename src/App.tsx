import { useState } from 'react';
import { GameToolbar } from './components/GameToolbar';
import { LevelComplete } from './components/LevelComplete';
import { PhysicsJournal } from './components/PhysicsJournal';
import { SettingsModal } from './components/SettingsModal';
import { WelcomeScreen } from './components/WelcomeScreen';
import { WorldMap } from './components/WorldMap';
import { useGameProgress } from './hooks/useGameProgress';
import { LevelCompletionResult, LevelId, ScreenState } from './types/game';
import { audioManager } from './utils/audio';

export default function App() {
  const { progress, updateSettings, toggleMute, recordLevelCompletion, resetAllProgress } =
    useGameProgress();

  const [screen, setScreen] = useState<ScreenState>('welcome');
  const [activeLevel, setActiveLevel] = useState<LevelId>(1);
  const [gameInstanceKey, setGameInstanceKey] = useState(0);
  const [completionResult, setCompletionResult] = useState<LevelCompletionResult | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const startLevel = (lvl: LevelId) => {
    setCompletionResult(null);
    setActiveLevel(lvl);
    setGameInstanceKey((k) => k + 1);
    setScreen('game');
  };

  const handleLevelComplete = (result: LevelCompletionResult) => {
    recordLevelCompletion(result.levelId, result.starsEarned, result.scoreEarned);
    setCompletionResult(result);
  };

  return (
    <div className="min-h-screen w-full bg-sky-50 text-slate-900">
      {screen === 'welcome' && (
        <WelcomeScreen
          progress={progress}
          onPlayNew={() => setScreen('map')}
          onContinue={() => startLevel(progress.unlockedLevel)}
          onOpenJournal={() => setScreen('journal')}
          onOpenSettings={() => setSettingsOpen(true)}
          onToggleSound={toggleMute}
        />
      )}

      {screen === 'map' && (
        <WorldMap
          progress={progress}
          onSelectLevel={startLevel}
          onOpenJournal={() => setScreen('journal')}
          onBack={() => setScreen('welcome')}
        />
      )}

      {screen === 'journal' && (
        <PhysicsJournal
          progress={progress}
          onBack={() => setScreen(progress.completedLevels.length > 0 ? 'map' : 'welcome')}
        />
      )}

      {screen === 'game' && (
        <GameToolbar
          key={`${activeLevel}-${gameInstanceKey}`}
          levelId={activeLevel}
          soundEnabled={progress.settings.soundEnabled}
          onToggleSound={toggleMute}
          onExitToMap={() => {
            setCompletionResult(null);
            setScreen('map');
          }}
          onLevelComplete={handleLevelComplete}
        />
      )}

      {completionResult && (
        <LevelComplete
          result={completionResult}
          onReplay={() => startLevel(completionResult.levelId)}
          onNextLevel={() => {
            const next = Math.min(5, completionResult.levelId + 1) as LevelId;
            startLevel(next);
          }}
          onWorldMap={() => {
            setCompletionResult(null);
            setScreen('map');
          }}
        />
      )}

      {settingsOpen && (
        <SettingsModal
          settings={progress.settings}
          onUpdateSettings={updateSettings}
          onResetProgress={() => {
            audioManager.playClick();
            resetAllProgress();
          }}
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
}
