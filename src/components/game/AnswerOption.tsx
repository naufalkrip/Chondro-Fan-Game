import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';
import { audioEngine } from '../../services/audioService';

interface AnswerOptionProps {
  label: string; // A, B, C, D
  optionText: string;
  isSelected: boolean;
  isCorrect?: boolean | null;
  correctAnswer?: string;
  disabled: boolean;
  onSelect: () => void;
}

export const AnswerOption: React.FC<AnswerOptionProps> = ({
  label,
  optionText,
  isSelected,
  isCorrect,
  correctAnswer,
  disabled,
  onSelect
}) => {
  const handleClick = () => {
    if (!disabled) {
      audioEngine.playClick();
      onSelect();
    }
  };

  const isThisTheCorrectAnswer = correctAnswer && optionText.trim().toLowerCase() === correctAnswer.trim().toLowerCase();

  let stateStyles = "bg-chondro-surface/90 border-white/10 hover:border-chondro-red/50 hover:bg-chondro-card text-white";
  let iconState = null;

  if (isCorrect !== null && isCorrect !== undefined) {
    if (isSelected) {
      if (isCorrect) {
        stateStyles = "bg-emerald-950/90 border-emerald-500 shadow-lg shadow-emerald-500/20 text-emerald-100 ring-2 ring-emerald-500/50";
        iconState = <CheckCircle size={22} className="text-emerald-400 flex-shrink-0" />;
      } else {
        stateStyles = "bg-red-950/90 border-red-500 shadow-lg shadow-red-500/20 text-red-100 ring-2 ring-red-500/50";
        iconState = <XCircle size={22} className="text-red-400 flex-shrink-0" />;
      }
    } else if (isThisTheCorrectAnswer) {
      stateStyles = "bg-emerald-950/60 border-emerald-500/60 text-emerald-200 animate-pulse";
      iconState = <CheckCircle size={22} className="text-emerald-400 flex-shrink-0" />;
    } else {
      stateStyles = "bg-chondro-surface/40 border-white/5 text-slate-500 opacity-40";
    }
  }

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.01, y: -2 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      animate={isSelected && isCorrect === false ? { x: [-8, 8, -8, 8, 0] } : {}}
      transition={{ duration: 0.3 }}
      onClick={handleClick}
      disabled={disabled}
      className={`w-full p-4 md:p-5 rounded-2xl border flex items-center justify-between text-left transition-all duration-200 cursor-pointer ${stateStyles}`}
    >
      <div className="flex items-center gap-3.5 pr-2">
        <span className="w-8 h-8 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center font-black text-xs md:text-sm text-chondro-red flex-shrink-0">
          {label}
        </span>
        <span className="text-sm md:text-base font-bold leading-snug">
          {optionText}
        </span>
      </div>

      {iconState}
    </motion.button>
  );
};
