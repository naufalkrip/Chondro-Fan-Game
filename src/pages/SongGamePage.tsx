import React from 'react';
import { useGameEngine } from '../hooks/useGameEngine';
import { GameHeader } from '../components/game/GameHeader';
import { Timer } from '../components/game/Timer';
import { ComboDisplay } from '../components/game/ComboDisplay';
import { ScoreDisplay } from '../components/game/ScoreDisplay';
import { QuestionCard } from '../components/game/QuestionCard';
import { AudioPlayer } from '../components/game/AudioPlayer';
import { AnswerOption } from '../components/game/AnswerOption';
import { GameResult } from '../components/game/GameResult';
import { LoadingState } from '../components/common/LoadingState';
import { EmptyState } from '../components/common/EmptyState';
import { motion } from 'framer-motion';

interface SongGamePageProps {
  playerName: string;
  onExit: () => void;
  onViewLeaderboard: () => void;
}

export const SongGamePage: React.FC<SongGamePageProps> = ({
  playerName,
  onExit,
  onViewLeaderboard
}) => {
  const engine = useGameEngine({ playerName, mode: 'song' });

  if (engine.gameStatus === 'starting') {
    return <LoadingState message="Memuat soal Tebak Lagu..." />;
  }

  if (engine.questions.length === 0) {
    return <EmptyState title="Belum ada soal Tebak Lagu" description="Kembali ke menu utama atau hubungi admin." onAction={onExit} actionText="KEMBALI" />;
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
      <div className="w-full max-w-md mx-auto p-6 text-center space-y-6 my-auto glass-panel rounded-3xl border-chondro-red/40">
        <h2 className="text-2xl font-black text-white">TEBAK LAGU MB CHONDRO 🎵</h2>
        <p className="text-xs text-slate-300">
          Dengarkan cuplikan audio dan tebak judul lagu mars atau cadence yang tepat sebelum waktu habis!
        </p>
        <button
          onClick={engine.startGame}
          className="w-full py-4 bg-gradient-to-r from-chondro-red-dark via-chondro-red to-chondro-red-hover text-white font-black rounded-2xl shadow-xl hover:brightness-110"
        >
          MULAI GAME SEKARANG ▶
        </button>
      </div>
    );
  }

  const q = engine.currentQuestion;
  if (!q) return null;

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-12">
      {/* Game Top Header */}
      <GameHeader
        playerName={playerName}
        questionIndex={engine.currentIndex}
        totalQuestions={engine.totalQuestions}
        score={engine.score}
        combo={engine.combo}
        onExit={onExit}
      />

      {/* Status Indicators Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4">
        <div className="w-full sm:w-64">
          <Timer timeRemaining={engine.timeRemaining} totalTime={q.timeLimit || 20} />
        </div>

        <div className="flex items-center gap-3">
          <ComboDisplay combo={engine.combo} />
          <ScoreDisplay score={engine.score} pointGained={engine.pointGained} />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4">
        {/* Left Column: Audio Player & Question */}
        <div className="space-y-6">
          <AudioPlayer
            audioUrl={q.media}
            artist={q.artist || 'MB Chondro Ensemble'}
            startTime={q.startTime || 0}
            duration={q.duration || 15}
          />

          <QuestionCard
            question={q}
            usedClue={engine.usedClue}
            onTriggerClue={engine.triggerClue}
          />
        </div>

        {/* Right Column: Multiple Choice Options */}
        <div className="space-y-3">
          <span className="text-xs uppercase font-extrabold tracking-wider text-slate-400 block px-1">
            PILIH JAWABAN YANG BENAR:
          </span>

          {q.options?.map((opt, idx) => {
            const isSelected = engine.selectedAnswer === opt;

            return (
              <AnswerOption
                key={idx}
                label={optionLabels[idx] || '#'}
                optionText={opt}
                isSelected={isSelected}
                isCorrect={engine.isCorrect}
                correctAnswer={q.correctAnswer}
                disabled={engine.gameStatus !== 'playing'}
                onSelect={() => engine.submitAnswer(opt)}
              />
            );
          })}

          {/* Feedback Indicator Overlay */}
          {engine.gameStatus === 'feedback' && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-2xl text-center font-black text-sm border ${
                engine.isCorrect
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                  : 'bg-red-950/80 border-red-500 text-red-300'
              }`}
            >
              {engine.isCorrect ? 'CORRECT! 🎉 +POINTS' : `WRONG! Jawaban benar: ${q.correctAnswer}`}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
