import React from 'react';
import { motion } from 'framer-motion';
import { Question } from '../../types/game';
import { HelpCircle, Music, User, LayoutGrid, Zap } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  usedClue?: boolean;
  onTriggerClue?: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  usedClue,
  onTriggerClue
}) => {
  const modeIcons = {
    song: <Music size={18} className="text-chondro-red" />,
    player: <User size={18} className="text-amber-400" />,
    formation: <LayoutGrid size={18} className="text-cyan-400" />
  };

  const difficultyBadges = {
    easy: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    medium: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    hard: 'bg-red-500/20 text-red-300 border-red-500/30'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full glass-panel rounded-3xl p-6 md:p-8 space-y-4 border-chondro-red/30 relative overflow-hidden"
    >
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-chondro-surface rounded-xl border border-white/10">
            {modeIcons[question.type]}
          </div>
          <span className="text-xs uppercase font-extrabold tracking-widest text-slate-300">
            {question.type === 'song' ? 'TEBAK LAGU' : question.type === 'player' ? 'TEBAK PEMAIN' : 'TEBAK FORMASI'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold uppercase tracking-wide ${difficultyBadges[question.difficulty]}`}>
            {question.difficulty}
          </span>
          <span className="px-2.5 py-1 bg-chondro-gold/20 text-chondro-gold border border-chondro-gold/30 rounded-lg text-[11px] font-extrabold flex items-center gap-1">
            <Zap size={12} />
            {question.points} PTS
          </span>
        </div>
      </div>

      {/* Main Question Heading */}
      <h2 className="text-lg md:text-2xl font-black text-white leading-relaxed tracking-tight">
        {question.question}
      </h2>

      {/* Clue Section */}
      {question.clue && (
        <div className="pt-2">
          {!usedClue ? (
            <button
              onClick={onTriggerClue}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/40 rounded-xl text-xs font-bold text-amber-300 transition-colors"
            >
              <HelpCircle size={15} />
              <span>Buka Clue (-25 PTS)</span>
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="p-3.5 bg-amber-950/40 border border-amber-500/40 rounded-xl text-xs text-amber-200 font-medium flex items-start gap-2"
            >
              <HelpCircle size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold block text-amber-400">CLUE:</span>
                {question.clue}
              </div>
            </motion.div>
          )}
        </div>
      )}
    </motion.div>
  );
};
