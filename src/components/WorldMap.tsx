import React from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Lock, Play, Star } from 'lucide-react';
import { LEVELS } from '../data/levels';
import { LevelId, ProgressData } from '../types/game';
import { audioManager } from '../utils/audio';

interface WorldMapProps {
  progress: ProgressData;
  onSelectLevel: (levelId: LevelId) => void;
  onOpenJournal: () => void;
  onBack: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({
  progress,
  onSelectLevel,
  onOpenJournal,
  onBack,
}) => {
  const totalStars = Object.values(progress.starsByLevel).reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-sky-200 via-emerald-100 to-amber-100 p-4 sm:p-6 flex flex-col">
      {/* Header */}
      <header className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-4 pb-4">
        <button
          onClick={() => {
            audioManager.playClick();
            onBack();
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 hover:bg-white border border-sky-200 text-slate-800 text-sm font-bold shadow-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Home</span>
        </button>

        <div className="text-center">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">Adventure World Map</h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Choose an unlocked world to experiment and collect stars!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/90 border border-amber-200 text-sm font-bold font-mono-num text-slate-800">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            <span>{totalStars} / 15</span>
          </div>

          <button
            onClick={() => {
              audioManager.playClick();
              onOpenJournal();
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 border-b-2 border-amber-600 text-slate-950 text-sm font-bold shadow-sm cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Journal</span>
          </button>
        </div>
      </header>

      {/* Interactive Map Canvas & Level Cards */}
      <div className="max-w-6xl w-full mx-auto flex-1 flex flex-col gap-6 justify-center">
        {/* Visual Adventure Trail Map (Desktop & Tablet friendly) */}
        <div className="relative w-full h-72 sm:h-96 bg-gradient-to-br from-emerald-200 via-sky-100 to-teal-200 border-4 border-white rounded-3xl shadow-xl overflow-hidden">
          {/* Winding SVG Path connecting all 5 locations */}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            <ellipse cx="18" cy="76" rx="22" ry="18" fill="#86EFAC" opacity="0.7" />
            <ellipse cx="52" cy="48" rx="26" ry="22" fill="#A7F3D0" opacity="0.6" />
            <ellipse cx="86" cy="64" rx="20" ry="22" fill="#67E8F9" opacity="0.55" />
            <path
              d="M 14 68 Q 24 44, 34 42 T 54 64 T 72 38 T 88 62"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeDasharray="2.5 2"
            />
          </svg>

          {LEVELS.map((lvl) => {
            const unlocked = lvl.id <= progress.unlockedLevel;
            const completed = progress.completedLevels.includes(lvl.id);
            const stars = progress.starsByLevel[lvl.id] ?? 0;
            const isCurrentNext = lvl.id === progress.unlockedLevel && !completed;

            return (
              <button
                key={lvl.id}
                disabled={!unlocked}
                onClick={() => {
                  audioManager.playClick();
                  audioManager.startMusic();
                  onSelectLevel(lvl.id);
                }}
                style={{ left: `${lvl.mapPosition.xPercent}%`, top: `${lvl.mapPosition.yPercent}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-1 group ${
                  unlocked ? 'cursor-pointer' : 'cursor-not-allowed opacity-75'
                }`}
              >
                <div
                  className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-4 flex items-center justify-center shadow-lg transition-transform ${
                    unlocked ? 'group-hover:scale-110' : ''
                  } ${
                    completed
                      ? 'bg-emerald-500 border-white text-white'
                      : unlocked
                      ? 'bg-amber-400 border-white text-slate-950 animate-float-bob'
                      : 'bg-slate-400 border-slate-200 text-slate-100'
                  }`}
                >
                  {completed ? (
                    <CheckCircle2 className="w-7 h-7" />
                  ) : unlocked ? (
                    <span className="font-display font-bold text-xl">{lvl.id}</span>
                  ) : (
                    <Lock className="w-6 h-6" />
                  )}
                  {isCurrentNext && (
                    <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white">
                      !
                    </span>
                  )}
                </div>

                <div className="bg-white/95 px-2.5 py-1 rounded-xl border border-slate-200 shadow-sm text-center">
                  <div className="font-display font-bold text-xs text-slate-900 whitespace-nowrap">
                    {lvl.name}
                  </div>
                  <div className="flex items-center justify-center gap-0.5 mt-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${s <= stars ? 'text-amber-500 fill-amber-400' : 'text-slate-300'}`}
                      />
                    ))}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Accessible Level Cards Strip (great for mobile & clear details) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {LEVELS.map((lvl) => {
            const unlocked = lvl.id <= progress.unlockedLevel;
            const completed = progress.completedLevels.includes(lvl.id);
            const stars = progress.starsByLevel[lvl.id] ?? 0;

            return (
              <div
                key={lvl.id}
                className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                  unlocked
                    ? 'bg-white border-sky-200 shadow-sm'
                    : 'bg-white/60 border-slate-200 opacity-70'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-700">
                    <span>LEVEL {lvl.id}</span>
                    <span className="font-mono-num text-amber-600">{stars}/3 ★</span>
                  </div>
                  <h2 className="font-display font-bold text-base text-slate-900">{lvl.name}</h2>
                  <p className="text-xs text-slate-600">{lvl.subtitle}</p>
                </div>

                <button
                  disabled={!unlocked}
                  onClick={() => {
                    audioManager.playClick();
                    audioManager.startMusic();
                    onSelectLevel(lvl.id);
                  }}
                  className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    unlocked
                      ? completed
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-white cursor-pointer'
                        : 'bg-amber-400 hover:bg-amber-300 text-slate-950 cursor-pointer'
                      : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {unlocked ? <Play className="w-3.5 h-3.5 fill-current" /> : <Lock className="w-3.5 h-3.5" />}
                  <span>{completed ? 'Replay' : unlocked ? 'Play Level' : 'Locked'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
