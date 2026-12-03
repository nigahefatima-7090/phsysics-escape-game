import React from 'react';
import { BookOpen, Globe, Sparkles, Zap } from 'lucide-react';
import { LevelLearningSummary } from '../types/game';

interface LearningPanelProps {
  learning: LevelLearningSummary;
}

export const LearningPanel: React.FC<LearningPanelProps> = ({ learning }) => {
  return (
    <div className="bg-sky-50 border-2 border-sky-200 rounded-2xl p-5 space-y-4 text-left">
      <div className="flex items-center gap-2 text-sky-800 font-display font-bold text-lg">
        <BookOpen className="w-5 h-5 text-sky-600" />
        <span>Physics Learned: {learning.concept}</span>
      </div>

      <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
        {learning.simpleExplanation}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
        <div className="bg-white border border-sky-200 rounded-xl p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-emerald-700">
            <Zap className="w-4 h-4" />
            <span>What Happened?</span>
          </div>
          <p className="text-slate-700 leading-relaxed">{learning.whatHappened}</p>
        </div>

        <div className="bg-white border border-sky-200 rounded-xl p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-700">
            <Globe className="w-4 h-4" />
            <span>Real-World Example</span>
          </div>
          <p className="text-slate-700 leading-relaxed">{learning.realWorldExample}</p>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs sm:text-sm text-amber-950">
        <Sparkles className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
        <div>
          <strong>Fun Science Fact: </strong>
          {learning.interestingFact}
        </div>
      </div>
    </div>
  );
};
