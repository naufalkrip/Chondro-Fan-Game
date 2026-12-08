import React from 'react';
import { clsx } from 'clsx';
import { Check, X } from 'lucide-react';

interface GameAnswerOptionProps {
  label: string; // 'A', 'B', 'C', 'D'
  text: string;
  selected: boolean;
  correctAnswer: string;
  isAnswered: boolean;
  onClick: () => void;
}

export const GameAnswerOption: React.FC<GameAnswerOptionProps> = ({
  label,
  text,
  selected,
  correctAnswer,
  isAnswered,
  onClick,
}) => {
  const isThisCorrect = text === correctAnswer;
  const isThisWrongSelected = selected && !isThisCorrect;

  return (
    <button
      disabled={isAnswered}
      onClick={onClick}
      className={clsx(
        'w-full py-2.5 px-3.5 rounded-xl border-2 font-display text-left flex items-center justify-between transition-all select-none',
        !isAnswered && [
          'bg-gradient-to-b from-[#fffcf0] to-[#fbebc4] border-amber-500 text-amber-950 shadow-md',
          'hover:scale-[1.02] hover:border-amber-600 active:scale-[0.98]',
        ],
        isAnswered && isThisCorrect && [
          'bg-gradient-to-b from-green-100 to-green-200 border-green-600 text-green-950 shadow-lg font-black',
        ],
        isAnswered && isThisWrongSelected && [
          'bg-gradient-to-b from-red-100 to-red-200 border-red-600 text-red-950 shadow-md',
        ],
        isAnswered && !isThisCorrect && !isThisWrongSelected && [
          'bg-stone-100/70 border-stone-300 text-stone-400 opacity-60',
        ]
      )}
    >
      <div className="flex items-center gap-2.5 flex-1 pr-2">
        {/* Letter Badge */}
        <span
          className={clsx(
            'w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0',
            !isAnswered && 'bg-amber-400 text-amber-950 border border-amber-600',
            isAnswered && isThisCorrect && 'bg-green-600 text-white',
            isAnswered && isThisWrongSelected && 'bg-red-600 text-white',
            isAnswered && !isThisCorrect && !isThisWrongSelected && 'bg-stone-300 text-stone-600'
          )}
        >
          {label}
        </span>
        <span className="text-xs md:text-sm font-bold leading-tight line-clamp-2">
          {text}
        </span>
      </div>

      {/* Right status icon if answered */}
      {isAnswered && (
        <div className="shrink-0">
          {isThisCorrect && <Check className="w-5 h-5 text-green-600 stroke-[3]" />}
          {isThisWrongSelected && <X className="w-5 h-5 text-red-600 stroke-[3]" />}
        </div>
      )}
    </button>
  );
};

