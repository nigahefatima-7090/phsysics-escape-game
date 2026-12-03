import React from 'react';
import { ArrowLeft, BookOpen, Lock } from 'lucide-react';
import { JOURNAL_CONCEPTS } from '../data/worlds';
import { JournalConcept, ProgressData } from '../types/game';
import { audioManager } from '../utils/audio';

interface PhysicsJournalProps {
  progress: ProgressData;
  onBack: () => void;
}

const ConceptIllustration: React.FC<{ type: JournalConcept['illustrationType'] }> = ({ type }) => {
  if (type === 'gravity') {
    return (
      <svg viewBox="0 0 180 110" className="w-full h-28 bg-sky-50 rounded-xl border border-sky-100">
        <rect x="20" y="22" width="55" height="12" rx="4" fill="#16A34A" />
        <circle cx="95" cy="36" r="14" fill="#F97316" />
        <path d="M 95 55 L 95 82 M 88 75 L 95 84 L 102 75" stroke="#0284C7" strokeWidth="3" fill="none" strokeLinecap="round" />
        <rect x="70" y="90" width="50" height="12" rx="4" fill="#D97706" />
      </svg>
    );
  }
  if (type === 'incline') {
    return (
      <svg viewBox="0 0 180 110" className="w-full h-28 bg-emerald-50 rounded-xl border border-emerald-100">
        <polygon points="24,88 156,88 24,26" fill="#D97706" opacity="0.85" />
        <circle cx="62" cy="34" r="13" fill="#F97316" />
        <path d="M 85 40 L 122 57" stroke="#15803D" strokeWidth="3" strokeDasharray="4 4" />
      </svg>
    );
  }
  if (type === 'friction') {
    return (
      <svg viewBox="0 0 180 110" className="w-full h-28 bg-amber-50 rounded-xl border border-amber-100">
        <rect x="18" y="76" width="68" height="16" rx="4" fill="#BAE6FD" />
        <rect x="94" y="76" width="68" height="16" rx="4" fill="#FDBA74" />
        <circle cx="122" cy="60" r="14" fill="#F97316" />
        <path d="M 102 74 L 142 74" stroke="#C2410C" strokeWidth="3" strokeDasharray="3 3" />
      </svg>
    );
  }
  if (type === 'lever') {
    return (
      <svg viewBox="0 0 180 110" className="w-full h-28 bg-violet-50 rounded-xl border border-violet-100">
        <polygon points="75,92 90,64 105,92" fill="#475569" />
        <rect x="26" y="56" width="128" height="10" rx="4" fill="#D97706" />
        <rect x="34" y="34" width="22" height="22" rx="4" fill="#64748B" />
        <rect x="124" y="34" width="22" height="22" rx="4" fill="#7C3AED" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 110" className="w-full h-28 bg-rose-50 rounded-xl border border-rose-100">
      <rect x="14" y="66" width="38" height="32" rx="4" fill="#10B981" />
      <rect x="78" y="66" width="24" height="32" rx="4" fill="#64748B" />
      <rect x="128" y="66" width="38" height="32" rx="4" fill="#10B981" />
      <rect x="36" y="54" width="108" height="12" rx="4" fill="#D97706" />
    </svg>
  );
};

export const PhysicsJournal: React.FC<PhysicsJournalProps> = ({ progress, onBack }) => {
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-amber-50 via-white to-sky-50 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-amber-200 pb-4">
          <button
            onClick={() => {
              audioManager.playClick();
              onBack();
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold shadow-sm cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-amber-600" />
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Explorer’s Physics Journal
            </h1>
          </div>

          <div className="text-sm font-bold font-mono-num text-amber-700">
            {progress.learnedConceptIds.length} / {JOURNAL_CONCEPTS.length} Discovered
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {JOURNAL_CONCEPTS.map((concept) => {
            const unlocked = progress.learnedConceptIds.includes(concept.id);

            return (
              <div
                key={concept.id}
                className={`rounded-3xl border-2 p-5 space-y-4 ${
                  unlocked
                    ? 'bg-white border-sky-200 shadow-sm'
                    : 'bg-slate-50 border-slate-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-slate-900">{concept.name}</h2>
                  <span className="text-xs font-bold font-mono-num text-sky-700">
                    Level {concept.levelIds.join(', ')}
                  </span>
                </div>

                {unlocked ? (
                  <>
                    <ConceptIllustration type={concept.illustrationType} />
                    <div className="space-y-2 text-sm">
                      <p className="text-slate-700 leading-relaxed">{concept.definition}</p>
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs sm:text-sm text-amber-950">
                        <strong>Everyday Life: </strong>
                        {concept.everydayExample}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="h-36 rounded-2xl bg-slate-100 border border-dashed border-slate-300 flex flex-col items-center justify-center gap-2 text-slate-500 text-sm">
                    <Lock className="w-6 h-6" />
                    <span>Complete Level {concept.levelIds[0]} to unlock this concept!</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
