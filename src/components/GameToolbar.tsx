import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Star,
  Trash2,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LEVELS } from '../data/levels';
import { SURFACE_CONFIG } from '../game/objects/LevelEntities';
import { GameHudBridge, LevelCompletionResult, LevelId, SurfaceMaterial } from '../types/game';
import { audioManager } from '../utils/audio';
import { GameCanvas, GameCanvasHandle } from './GameCanvas';

interface GameToolbarProps {
  levelId: LevelId;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExitToMap: () => void;
  onLevelComplete: (result: LevelCompletionResult) => void;
}

export const GameToolbar: React.FC<GameToolbarProps> = ({
  levelId,
  soundEnabled,
  onToggleSound,
  onExitToMap,
  onLevelComplete,
}) => {
  const levelDef = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
  const canvasHandle = useRef<GameCanvasHandle | null>(null);

  const [hud, setHud] = useState<GameHudBridge>({
    phase: 'editing',
    attempts: 0,
    undoCount: 0,
    starsCollectedInWorld: 0,
    feedbackMessage: levelDef.intro.shortPrompt,
    selectedObject: null,
    liveReadout: '',
    dropHeightLevel: 'medium',
    activeSurfaceChoice: 'sand',
  });

  const [showIntroCard, setShowIntroCard] = useState(true);
  const [hintStep, setHintStep] = useState(0);
  const [hintVisible, setHintVisible] = useState(false);

  const handleOpenHint = () => {
    audioManager.playClick();
    if (!hintVisible) {
      setHintStep((prev) => Math.max(1, prev));
      setHintVisible(true);
    } else {
      setHintStep((prev) => Math.min(3, prev + 1));
    }
  };

  return (
    <div className="h-screen w-full bg-sky-50 flex flex-col overflow-hidden">
      {/* TOP COMPACT BAR */}
      <header className="bg-white border-b-2 border-sky-200 px-3 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => {
              audioManager.playClick();
              onExitToMap();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>World Map</span>
          </button>

          <div className="min-w-0">
            <div className="font-display font-bold text-sm sm:text-base text-slate-900 truncate">
              Level {levelDef.id}: {levelDef.name}
            </div>
            <div className="text-xs text-slate-600 truncate max-w-md">{levelDef.mission}</div>
          </div>
        </div>

        {/* Status & Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold font-mono-num text-amber-700">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
            <span>{hud.starsCollectedInWorld}/2</span>
          </div>

          <div className="hidden sm:block text-xs font-mono-num font-semibold text-slate-600">
            Tries: {hud.attempts}
          </div>

          <button
            onClick={handleOpenHint}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-900 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
            <span>Hint {hintStep > 0 ? `(${hintStep}/3)` : ''}</span>
          </button>

          <button
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4 text-rose-500" />}
          </button>
        </div>
      </header>

      {/* MAIN GAMEPLAY STAGE */}
      <div className="relative flex-1 min-h-0 p-2 sm:p-3 flex items-center justify-center">
        <GameCanvas
          ref={canvasHandle}
          levelId={levelId}
          onHudUpdate={setHud}
          onLevelComplete={onLevelComplete}
        />

        {/* Pre-Level Concept Intro Card */}
        {showIntroCard && (
          <div className="absolute inset-0 z-30 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white border-4 border-sky-300 rounded-3xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  Level {levelDef.id} · {levelDef.conceptTag}
                </span>
                <button
                  onClick={() => setShowIntroCard(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Close intro"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900">{levelDef.intro.conceptTitle}</h2>
              <p className="text-sm text-slate-700 leading-relaxed">{levelDef.intro.shortPrompt}</p>
              {levelDef.intro.formulaHint && (
                <div className="bg-sky-50 border border-sky-200 rounded-xl px-3.5 py-2 text-xs font-bold font-mono-num text-sky-900">
                  Tip: {levelDef.intro.formulaHint}
                </div>
              )}
              <button
                onClick={() => {
                  audioManager.playClick();
                  setShowIntroCard(false);
                }}
                className="w-full py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 text-slate-950 font-display font-bold text-base cursor-pointer"
              >
                Start Experiment!
              </button>
            </div>
          </div>
        )}

        {/* Contextual Hint Popover */}
        {hintVisible && hintStep > 0 && (
          <div className="absolute top-4 right-4 z-20 w-72 sm:w-80 bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 shadow-xl space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-display font-bold text-sm text-amber-900">
                Hint {hintStep} of 3
              </span>
              <button
                onClick={() => setHintVisible(false)}
                className="text-amber-700 hover:text-amber-950 cursor-pointer"
                aria-label="Close hint"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
              {levelDef.hints[hintStep - 1]}
            </p>
            {hintStep < 3 && (
              <button
                onClick={handleOpenHint}
                className="w-full py-1.5 rounded-xl bg-amber-200 hover:bg-amber-300 text-amber-950 text-xs font-bold cursor-pointer"
              >
                Next Clue ({hintStep + 1}/3)
              </button>
            )}
          </div>
        )}

        {/* Safe Failure / Try Again Banner */}
        {hud.phase === 'failed' && (
          <div className="absolute inset-0 z-20 bg-slate-900/35 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white border-4 border-amber-300 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
              <h3 className="font-display text-xl font-bold text-slate-900">Almost! Let’s Tweak &amp; Try Again</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{hud.feedbackMessage}</p>
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    audioManager.playClick();
                    canvasHandle.current?.retryWithEdits();
                  }}
                  className="flex-1 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 text-slate-950 font-display font-bold text-sm cursor-pointer"
                >
                  Edit &amp; Try Again
                </button>
                <button
                  onClick={() => canvasHandle.current?.reset()}
                  className="px-4 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM TOOL & SIMULATION CONTROLS */}
      <footer className="bg-white border-t-2 border-sky-200 px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
        {/* Left: Feedback & Live Physics Readout */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="text-xs sm:text-sm font-semibold text-slate-700 truncate">
            {hud.feedbackMessage}
          </div>
          {hud.liveReadout && (
            <div className="px-2.5 py-1 rounded-lg bg-sky-100 text-sky-900 font-mono-num text-xs font-bold whitespace-nowrap">
              {hud.liveReadout}
            </div>
          )}
        </div>

        {/* Center: Level-Specific Tools (Drop Height / Rotate / Friction Materials) */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Level 1 Drop Height Selector */}
          {levelId === 1 && (
            <div className="flex items-center gap-1 bg-sky-50 border border-sky-200 p-1 rounded-xl">
              <span className="text-[11px] font-bold text-sky-800 px-2">Height:</span>
              {(['low', 'medium', 'high'] as const).map((h) => (
                <button
                  key={h}
                  disabled={hud.phase !== 'editing'}
                  onClick={() => canvasHandle.current?.setDropHeight(h)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                    hud.dropHeightLevel === h
                      ? 'bg-sky-600 text-white'
                      : 'text-sky-800 hover:bg-sky-100 disabled:opacity-50'
                  }`}
                >
                  {h}
                </button>
              ))}
            </div>
          )}

          {/* Level 3 Friction Surface Palette */}
          {levelId === 3 && (
            <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 p-1 rounded-xl">
              <span className="text-[11px] font-bold text-amber-900 px-1.5">Surface:</span>
              {(['ice', 'wood', 'grass', 'sand'] as SurfaceMaterial[]).map((mat) => (
                <button
                  key={mat}
                  disabled={hud.phase !== 'editing'}
                  onClick={() => canvasHandle.current?.setSurfaceChoice(mat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    hud.activeSurfaceChoice === mat
                      ? 'bg-amber-400 text-slate-950 shadow-sm'
                      : 'text-slate-700 hover:bg-amber-100 disabled:opacity-50'
                  }`}
                >
                  {SURFACE_CONFIG[mat].label}
                </button>
              ))}
            </div>
          )}

          {/* Rotate / Remove controls for selected Ramp, Beam, or Gate */}
          {hud.phase === 'editing' && hud.selectedObject?.canRotate && (
            <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 p-1 rounded-xl">
              <span className="text-[11px] font-bold text-amber-900 px-1.5 hidden md:inline">
                {hud.selectedObject.label} ({hud.selectedObject.angleDeg}°)
              </span>
              <button
                onClick={() => canvasHandle.current?.rotateSelected(-8)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-200 text-slate-800 text-xs font-bold cursor-pointer"
                title="Tilt Counter-Clockwise"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Tilt -</span>
              </button>
              <button
                onClick={() => canvasHandle.current?.rotateSelected(8)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-amber-200 text-slate-800 text-xs font-bold cursor-pointer"
                title="Tilt Clockwise"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Tilt +</span>
              </button>
            </div>
          )}

          {hud.phase === 'editing' && hud.selectedObject?.canRemove && (
            <button
              onClick={() => canvasHandle.current?.removeSelected()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove {hud.selectedObject.label}</span>
            </button>
          )}
        </div>

        {/* Right: Play / Pause / Undo / Reset */}
        <div className="flex items-center gap-2 shrink-0">
          {hud.phase === 'editing' ? (
            <button
              onClick={() => canvasHandle.current?.play()}
              className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 border-b-2 border-emerald-700 text-white font-display font-bold text-sm shadow-sm cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Play</span>
            </button>
          ) : hud.phase === 'running' ? (
            <>
              <button
                onClick={() => canvasHandle.current?.togglePause()}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Pause</span>
              </button>
              <button
                onClick={() => canvasHandle.current?.retryWithEdits()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-xs cursor-pointer whitespace-nowrap"
              >
                <span>Stop &amp; Edit</span>
              </button>
            </>
          ) : null}

          <button
            disabled={hud.phase !== 'editing' || hud.undoCount === 0}
            onClick={() => canvasHandle.current?.undo()}
            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-bold cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" />
            <span>Undo</span>
          </button>

          <button
            onClick={() => canvasHandle.current?.reset()}
            className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </footer>
    </div>
  );
};
