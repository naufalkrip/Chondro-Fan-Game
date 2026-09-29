import React from 'react';
import { useGameEngine } from '../hooks/useGameEngine';
import { GameHeader } from '../components/game/GameHeader';
import { Timer } from '../components/game/Timer';
import { ComboDisplay } from '../components/game/ComboDisplay';
import { ScoreDisplay } from '../components/game/ScoreDisplay';
import { QuestionCard } from '../components/game/QuestionCard';
import { FormationBoard } from '../components/game/FormationBoard';
import { GameResult } from '../components/game/GameResult';
import { LoadingState } from '../components/common/LoadingState';
import { EmptyState } from '../components/common/EmptyState';

interface FormationGamePageProps {
  playerName: string;
  onExit: () => void;
  onViewLeaderboard: () => void;
}

export const FormationGamePage: React.FC<FormationGamePageProps> = ({
  playerName,
  onExit,
  onViewLeaderboard
}) => {
  const engine = useGameEngine({ playerName, mode: 'formation' });

  if (engine.gameStatus === 'starting') {
    return <LoadingState message="Memuat soal Tebak Formasi..." />;
  }

  if (engine.questions.length === 0) {
    return <EmptyState title="Belum ada soal Tebak Formasi" description="Kembali ke menu utama atau hubungi admin." onAction={onExit} actionText="KEMBALI" />;
  }

  if (engine.gameStatus === 'finished' && engine.gameResult) {
    return (
      <GameResult
        result={engine.gameResult}
        onPlayAgain={engine.startGame}
        onViewLeaderboard={onViewLeaderboard}
      />
    );
  }

  if (engine.gameStatus === 'idle') {
    return (
      <div className="w-full max-w-md mx-auto p-6 text-center space-y-6 my-auto glass-panel rounded-3xl border-cyan-500/40">
        <h2 className="text-2xl font-black text-white">TEBAK FORMASI MB CHONDRO 🥁</h2>
        <p className="text-xs text-slate-300">
          Susun para pemain sesuai slot posisi formasi marching band yang tepat di atas lapangan!
        </p>
        <button
          onClick={engine.startGame}
          className="w-full py-4 bg-gradient-to-r from-cyan-600 via-teal-500 to-emerald-400 text-slate-950 font-black rounded-2xl shadow-xl hover:brightness-110"
        >
          MULAI GAME SEKARANG ▶
        </button>
      </div>
    );
  }

  const q = engine.currentQuestion;
  if (!q) return null;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <GameHeader
        playerName={playerName}
        questionIndex={engine.currentIndex}
        totalQuestions={engine.totalQuestions}
        score={engine.score}
        combo={engine.combo}
        onExit={onExit}
      />

      {/* Timer & Score status */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4">
        <div className="w-full sm:w-64">
          <Timer timeRemaining={engine.timeRemaining} totalTime={q.timeLimit || 45} />
        </div>

        <div className="flex items-center gap-3">
          <ComboDisplay combo={engine.combo} />
          <ScoreDisplay score={engine.score} pointGained={engine.pointGained} />
        </div>
      </div>

      <div className="px-4 space-y-6">
        <QuestionCard
          question={q}
          usedClue={engine.usedClue}
          onTriggerClue={engine.triggerClue}
        />

        {/* Formation Interactive Board */}
        <FormationBoard
          formationId={q.formationId}
          onSubmit={(earnedPoints) => {
            engine.submitAnswer('f_completed', earnedPoints);
          }}
          disabled={engine.gameStatus !== 'playing'}
        />
      </div>
    </div>
  );
};
