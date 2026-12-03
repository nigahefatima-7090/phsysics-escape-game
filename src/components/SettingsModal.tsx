import React, { useState } from 'react';
import { Music, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { GameSettings } from '../types/game';
import { audioManager } from '../utils/audio';

interface SettingsModalProps {
  settings: GameSettings;
  onUpdateSettings: (patch: Partial<GameSettings>) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetProgress,
  onClose,
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border-4 border-sky-200 rounded-3xl p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="font-display text-2xl font-bold text-slate-900">Game Settings</h2>
          <button
            onClick={() => {
              audioManager.playClick();
              onClose();
            }}
            aria-label="Close Settings"
            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sound Master Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {settings.soundEnabled ? (
              <Volume2 className="w-5 h-5 text-emerald-600" />
            ) : (
              <VolumeX className="w-5 h-5 text-rose-500" />
            )}
            <div>
              <div className="font-bold text-sm text-slate-900">All Sounds</div>
              <div className="text-xs text-slate-500">Turn sound effects and music on or off</div>
            </div>
          </div>
          <button
            onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
            className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              settings.soundEnabled ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-700'
            }`}
          >
            {settings.soundEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* SFX Volume */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-slate-700">
            <span>Sound Effects Volume</span>
            <span className="font-mono-num">{Math.round(settings.sfxVolume * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.sfxVolume}
            onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) })}
            className="w-full accent-sky-500 cursor-pointer"
          />
        </div>

        {/* Background Music */}
        <div className="space-y-2 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Music className="w-4 h-4 text-amber-500" />
              <span>Background Music</span>
            </div>
            <button
              onClick={() => {
                const next = !settings.musicEnabled;
                onUpdateSettings({ musicEnabled: next });
                if (next && settings.soundEnabled) audioManager.startMusic();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                settings.musicEnabled ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {settings.musicEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={settings.musicVolume}
            onChange={(e) => onUpdateSettings({ musicVolume: Number(e.target.value) })}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Reset Saved Progress */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-bold text-slate-900">Reset Adventure</div>
            <div className="text-xs text-slate-500">Clear unlocked levels and stars</div>
          </div>
          {!confirmingReset ? (
            <button
              onClick={() => setConfirmingReset(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  onResetProgress();
                  setConfirmingReset(false);
                }}
                className="px-3 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                Confirm
              </button>
              <button
                onClick={() => setConfirmingReset(false)}
                className="px-3 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
