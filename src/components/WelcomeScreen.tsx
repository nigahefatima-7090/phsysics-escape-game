import React from 'react';
import { BookOpen, Play, RotateCcw, Settings, Star, Volume2, VolumeX } from 'lucide-react';
import { ProgressData } from '../types/game';
import { audioManager } from '../utils/audio';

interface WelcomeScreenProps {
  progress: ProgressData;
  onPlayNew: () => void;
  onContinue: () => void;
  onOpenJournal: () => void;
  onOpenSettings: () => void;
  onToggleSound: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  progress,
  onPlayNew,
  onContinue,
  onOpenJournal,
  onOpenSettings,
  onToggleSound,
}) => {
  const hasSavedProgress = progress.completedLevels.length > 0 || progress.unlockedLevel > 1;
  const totalStars = Object.values(progress.starsByLevel).reduce((a, b) => a + b, 0);

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-100 flex flex-col justify-between p-4 sm:p-8">
      {/* Top Bar: Clean Sound & Settings actions */}
      <header className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between gap-4">
        <div className="font-display font-bold text-lg text-sky-950 whitespace-nowrap">
          Gravity &amp; Motion Lab
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              audioManager.playClick();
              onToggleSound();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white border border-sky-200 text-sky-900 text-sm font-semibold shadow-sm cursor-pointer whitespace-nowrap"
          >
            {progress.settings.soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4 text-emerald-600" />
                <span>Sound On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-rose-500" />
                <span>Muted</span>
              </>
            )}
          </button>

          <button
            onClick={() => {
              audioManager.playClick();
              onOpenSettings();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/90 hover:bg-white border border-sky-200 text-sky-900 text-sm font-semibold shadow-sm cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4 text-sky-700" />
            <span>Settings</span>
          </button>
        </div>
      </header>

      {/* Main Illustrated Hero Stage */}
      <main className="relative z-10 max-w-6xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center my-auto py-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-semibold text-sky-800 tracking-wide">
              Interactive 2D Physics Adventure · 5 Hands-On Worlds
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-[1.08] text-balance">
              Gravity and Motion Adventure
            </h1>
            <p className="text-slate-700 text-base sm:text-lg max-w-xl leading-relaxed">
              Join our young explorer across sunny valleys, rolling hills, and island bridges! Experiment
              with gravity, slopes, friction, and balance to solve fun science puzzles.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {hasSavedProgress && (
              <button
                onClick={() => {
                  audioManager.playClick();
                  audioManager.startMusic();
                  onContinue();
                }}
                className="flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 text-slate-950 font-display font-bold text-lg shadow-md transition-transform active:translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Continue Adventure</span>
              </button>
            )}

            <button
              onClick={() => {
                audioManager.playClick();
                audioManager.startMusic();
                onPlayNew();
              }}
              className={`flex items-center gap-2.5 px-7 py-4 rounded-2xl font-display font-bold text-lg shadow-md transition-transform active:translate-y-0.5 cursor-pointer whitespace-nowrap ${
                hasSavedProgress
                  ? 'bg-emerald-500 hover:bg-emerald-400 border-b-4 border-emerald-700 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 border-b-4 border-amber-600 text-slate-950'
              }`}
            >
              {hasSavedProgress ? <RotateCcw className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              <span>{hasSavedProgress ? 'Play From World Map' : 'Play'}</span>
            </button>

            <button
              onClick={() => {
                audioManager.playClick();
                onOpenJournal();
              }}
              className="flex items-center gap-2 px-5 py-4 rounded-2xl bg-white/95 hover:bg-white border-b-4 border-sky-300 text-sky-900 font-display font-bold text-base shadow-sm cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-5 h-5 text-sky-600" />
              <span>Physics Journal</span>
            </button>
          </div>

          {hasSavedProgress && (
            <div className="flex items-center gap-5 text-sm font-semibold text-slate-700 pt-1">
              <span className="flex items-center gap-1.5 font-mono-num">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                {totalStars} / 15 Stars
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{progress.completedLevels.length} / 5 Levels Completed</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{progress.totalScore} pts</span>
            </div>
          )}
        </div>

        {/* Illustrated Physics Playground & Cartoon Explorer */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-md bg-white/80 backdrop-blur-sm border-4 border-white rounded-3xl p-6 shadow-xl">
            <svg viewBox="0 0 360 280" className="w-full h-auto" aria-label="Friendly explorer physics illustration">
              {/* Sky & Sun */}
              <rect width="360" height="280" rx="20" fill="#E0F2FE" />
              <circle cx="295" cy="56" r="28" fill="#FDE047" />
              {/* Fluffy clouds */}
              <g fill="#FFFFFF">
                <circle cx="70" cy="55" r="18" />
                <circle cx="92" cy="48" r="22" />
                <circle cx="114" cy="56" r="16" />
              </g>
              {/* Green hills */}
              <ellipse cx="95" cy="260" rx="140" ry="65" fill="#86EFAC" />
              <ellipse cx="270" cy="265" rx="150" ry="70" fill="#4ADE80" />
              {/* Wooden Ramp & Rolling Orange Ball */}
              <polygon points="35,165 185,225 178,240 28,180" fill="#D97706" stroke="#78350F" strokeWidth="3" />
              <circle cx="110" cy="176" r="18" fill="#F97316" stroke="#9A3412" strokeWidth="3" />
              <circle cx="104" cy="170" r="5" fill="#FEF08A" />
              {/* Golden Star */}
              <polygon
                points="210,165 216,178 230,180 220,189 222,203 210,196 198,203 200,189 190,180 204,178"
                fill="#FBBF24"
                stroke="#B45309"
                strokeWidth="2.5"
              />
              {/* Friendly Cartoon Explorer */}
              <g transform="translate(245, 130)" className="animate-float-bob">
                {/* Backpack */}
                <rect x="-12" y="42" width="18" height="34" rx="7" fill="#EA580C" />
                {/* Legs & Boots */}
                <rect x="6" y="76" width="11" height="26" rx="4" fill="#1D4ED8" />
                <rect x="23" y="76" width="11" height="26" rx="4" fill="#1D4ED8" />
                <rect x="4" y="96" width="16" height="9" rx="4" fill="#78350F" />
                <rect x="22" y="96" width="16" height="9" rx="4" fill="#78350F" />
                {/* Green Explorer Vest */}
                <rect x="2" y="40" width="36" height="40" rx="10" fill="#10B981" />
                {/* Waving Arm */}
                <rect x="34" y="34" width="12" height="24" rx="6" transform="rotate(-35 38 42)" fill="#FDE68A" />
                {/* Head & Sun Hat */}
                <circle cx="20" cy="22" r="18" fill="#FDE68A" />
                <ellipse cx="20" cy="8" rx="26" ry="7" fill="#F59E0B" />
                <rect x="7" y="-2" width="26" height="10" rx="5" fill="#F59E0B" />
                {/* Eyes & Smile */}
                <circle cx="15" cy="21" r="2.8" fill="#0F172A" />
                <circle cx="26" cy="21" r="2.8" fill="#0F172A" />
                <path d="M 14 28 Q 20 34 26 28" fill="none" stroke="#9A3412" strokeWidth="2.5" strokeLinecap="round" />
              </g>
            </svg>
          </div>
        </div>
      </main>

      {/* Quiet bottom grass accent strip */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto text-xs text-emerald-900/80 font-medium flex justify-between items-center pt-2">
        <span>Works offline · Progress saved automatically</span>
        <span>5 Interactive Physics Challenges</span>
      </footer>
    </div>
  );
};
