import React from 'react';
import { ArrowRight, Map, RotateCcw, Star, Trophy } from 'lucide-react';
import { LEVELS } from '../data/levels';
import { LevelCompletionResult } from '../types/game';
import { audioManager } from '../utils/audio';
import { LearningPanel } from './LearningPanel';

interface LevelCompleteProps {
  result: LevelCompletionResult;
  onReplay: () => void;
  onNextLevel: () => void;
  onWorldMap: () => void;
}

export const LevelComplete: React.FC<LevelCompleteProps> = ({
  result,
  onReplay,
  onNextLevel,
  onWorldMap,
}) => {
  const levelDef = LEVELS.find((l) => l.id === result.levelId) ?? LEVELS[0];
  const isFinalLevel = result.levelId === 5;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
      <div className="w-full max-w-2xl bg-white border-4 border-amber-300 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl my-auto">
        {/* Celebration Header & Animated Stars */}
        <div className="text-center space-y-3">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center animate-float-bob">
            <Trophy className="w-8 h-8 text-amber-500" />
          </div>

          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
            {isFinalLevel ? 'Adventure Complete!' : 'Level Complete!'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-medium">
            {isFinalLevel
              ? 'Amazing work, Explorer! You mastered all five physics worlds!'
              : `Awesome job solving ${levelDef.name}!`}
          </p>

          {/* Animated Stars Row */}
          <div className="flex items-center justify-center gap-3 pt-1">
            {[1, 2, 3].map((s) => {
              const earned = s <= result.starsEarned;
              return (
                <Star
                  key={s}
                  className={`w-11 h-11 transition-transform duration-300 ${
                    earned
                      ? 'text-amber-500 fill-amber-400 scale-110 drop-shadow'
                      : 'text-slate-200 fill-slate-100'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-5 text-sm font-bold font-mono-num text-slate-700">
            <span>Score: +{result.scoreEarned} pts</span>
            <span aria-hidden="true">·</span>
            <span>Tries: {result.attemptsUsed}</span>
          </div>
        </div>

        {/* Learning Panel */}
        <LearningPanel learning={levelDef.learning} />

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
          <button
            onClick={() => {
              audioManager.playClick();
              onWorldMap();
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm cursor-pointer"
          >
            <Map className="w-4 h-4" />
            <span>World Map</span>
          </button>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              onClick={() => {
                audioManager.playClick();
                onReplay();
              }}
              className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Replay</span>
            </button>

            {!isFinalLevel && (
              <button
                onClick={() => {
                  audioManager.playClick();
                  onNextLevel();
                }}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 border-b-4 border-emerald-700 text-white font-display font-bold text-base cursor-pointer"
              >
                <span>Next Level</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
