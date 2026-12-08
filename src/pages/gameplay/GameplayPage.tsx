import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Pause, Heart, Star, Timer, RotateCcw, ArrowRight, Home } from 'lucide-react';
import confetti from 'canvas-confetti';
import { GameMobileLayout } from '../../components/layout/GameMobileLayout';
import { GameButton } from '../../components/common/GameButton';
import { StarRating } from '../../components/game/StarRating';
import { MemberSilhouetteViewer } from '../../components/game/MemberSilhouetteViewer';
import { AudioWaveViewer } from '../../components/game/AudioWaveViewer';
import { FormationViewer } from '../../components/game/FormationViewer';
import { GameAnswerOption } from '../../components/game/GameAnswerOption';
import { SCREEN_ASSETS } from '../../utils/assets';
import { adventureService } from '../../services/adventureService';
import { useGameplay } from '../../hooks/useGameplay';
import type { LevelInfo } from '../../types/adventure';

export const GameplayPage: React.FC = () => {
  const { levelId = 'lv1' } = useParams<{ levelId: string }>();
  const navigate = useNavigate();
  const [level, setLevel] = useState<LevelInfo | null>(null);

  useEffect(() => {
    adventureService.init();
    const all = adventureService.getLevels();
    const found = all.find(l => l.id === levelId) || all[0];
    setLevel(found);
  }, [levelId]);

  const gameplay = useGameplay(level);
  const {
    currentIndex,
    currentQuestion,
    questions,
    score,
    lives,
    timer,
    isPaused,
    selectedAnswer,
    answerStatus,
    isGameOver,
    isLevelComplete,
    starsEarned,
    correctCount,
    submitAnswer,
    nextQuestion,
    togglePause,
  } = gameplay;

  // Trigger confetti when level is complete with 2 or 3 stars
  useEffect(() => {
    if (isLevelComplete && starsEarned >= 2) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [isLevelComplete, starsEarned]);

  if (!level || !currentQuestion) return null;

  // Background asset based on quiz type
  const getQuizBg = () => {
    if (level.type === 'song') return SCREEN_ASSETS.songQuiz;
    if (level.type === 'formation') return SCREEN_ASSETS.formationQuiz;
    return SCREEN_ASSETS.memberQuiz;
  };

  // 1. GAME PAUSE OVERLAY
  if (isPaused) {
    return (
      <GameMobileLayout>
        <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
          <img
            src={SCREEN_ASSETS.gamePause}
            alt="Game Dijeda"
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
          <div className="relative z-10 pt-8" />
          <div className="relative z-10 px-6 pb-12 w-full flex flex-col items-center">
            <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-5 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-3">
              <h3 className="font-display font-black text-amber-950 text-xl uppercase text-center tracking-wide">
                Permainan Dijeda
              </h3>
              <p className="text-center text-xs font-semibold text-slate-700">
                Waktu sedang berhenti. Siap untuk melanjutkan?
              </p>
              <GameButton
                variant="green"
                size="lg"
                fullWidth
                onClick={togglePause}
                className="font-black uppercase text-base"
              >
                LANJUTKAN
              </GameButton>
              <GameButton
                variant="gold"
                size="md"
                fullWidth
                onClick={() => window.location.reload()}
                className="font-bold uppercase text-xs"
              >
                ULANGI LEVEL
              </GameButton>
              <GameButton
                variant="red"
                size="md"
                fullWidth
                onClick={() => navigate(`/map/${level.chapterId}`)}
                className="font-bold uppercase text-xs"
              >
                KELUAR KE PETA
              </GameButton>
            </div>
          </div>
        </div>
      </GameMobileLayout>
    );
  }

  // 2. LEVEL COMPLETE / RESULT OVERLAY
  if (isLevelComplete) {
    const isChapterEnd = level.levelNumber === 10;

    return (
      <GameMobileLayout>
        <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
          <img
            src={isChapterEnd ? SCREEN_ASSETS.chapterComplete : SCREEN_ASSETS.levelResult}
            alt={isChapterEnd ? 'Chapter Selesai' : 'Hasil Level'}
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
          <div className="relative z-10 pt-8" />

          <div className="relative z-10 px-6 pb-10 w-full flex flex-col items-center">
            <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-4 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col items-center gap-2">
              <StarRating stars={starsEarned} size="xl" className="my-1" />

              <h3 className="font-display font-black text-amber-950 text-xl tracking-wide uppercase text-center">
                {starsEarned > 0 ? 'LEVEL BERHASIL!' : 'COBA LAGI!'}
              </h3>

              <div className="w-full grid grid-cols-2 gap-2 bg-amber-100/90 p-2.5 rounded-xl border border-amber-300 text-center text-xs">
                <div>
                  <span className="text-[10px] font-bold text-amber-800">Total Skor</span>
                  <p className="font-black text-amber-950 text-base">{score}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-amber-800">Jawaban Benar</span>
                  <p className="font-black text-green-700 text-base">
                    {correctCount}/{questions.length}
                  </p>
                </div>
              </div>

              <div className="w-full flex flex-col gap-2 mt-2">
                <GameButton
                  variant="gold"
                  size="md"
                  fullWidth
                  onClick={() => navigate(`/map/${level.chapterId}`)}
                  iconRight={<ArrowRight className="w-4 h-4" />}
                  className="font-black uppercase text-sm"
                >
                  {isChapterEnd ? 'PILIH CHAPTER BERIKUTNYA' : 'LANJUT KE PETA'}
                </GameButton>

                <GameButton
                  variant="red"
                  size="sm"
                  fullWidth
                  onClick={() => window.location.reload()}
                  iconLeft={<RotateCcw className="w-4 h-4" />}
                  className="font-bold uppercase text-xs"
                >
                  MAIN ULANG LEVEL
                </GameButton>
              </div>
            </div>
          </div>
        </div>
      </GameMobileLayout>
    );
  }

  // 3. GAME OVER OVERLAY (Nyawa habis)
  if (isGameOver) {
    return (
      <GameMobileLayout>
        <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
          <img
            src={SCREEN_ASSETS.answerWrong}
            alt="Game Over"
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
          <div className="relative z-10 pt-8" />
          <div className="relative z-10 px-6 pb-10 w-full flex flex-col items-center">
            <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-5 rounded-2xl border-2 border-red-500 shadow-2xl flex flex-col items-center gap-3 text-center">
              <h3 className="font-display font-black text-red-700 text-2xl uppercase tracking-wide">
                Nyawa Habis!
              </h3>
              <p className="text-xs font-bold text-slate-700">
                Jangan menyerah! Coba lagi untuk menaklukkan level ini.
              </p>
              <GameButton
                variant="gold"
                size="md"
                fullWidth
                onClick={() => window.location.reload()}
                iconLeft={<RotateCcw className="w-4 h-4" />}
                className="font-black uppercase text-sm"
              >
                COBA LAGI
              </GameButton>
              <GameButton
                variant="red"
                size="sm"
                fullWidth
                onClick={() => navigate(`/map/${level.chapterId}`)}
                iconLeft={<Home className="w-4 h-4" />}
                className="font-bold uppercase text-xs"
              >
                KEMBALI KE PETA
              </GameButton>
            </div>
          </div>
        </div>
      </GameMobileLayout>
    );
  }

  // 4. ANSWER FEEDBACK OVERLAY (Jawaban Benar / Jawaban Salah)
  if (answerStatus !== 'idle') {
    const isCorrect = answerStatus === 'correct';
    return (
      <GameMobileLayout>
        <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
          <img
            src={isCorrect ? SCREEN_ASSETS.answerCorrect : SCREEN_ASSETS.answerWrong}
            alt={isCorrect ? 'Jawaban Benar' : 'Jawaban Salah'}
            className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
          />
          <div className="relative z-10 pt-8" />

          {/* Feedback Bottom Panel */}
          <div className="relative z-10 px-6 pb-12 w-full flex flex-col items-center">
            <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-4 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col items-center gap-2">
              <h4
                className={`font-display font-black text-lg uppercase tracking-wide ${
                  isCorrect ? 'text-green-700' : 'text-red-700'
                }`}
              >
                {isCorrect ? '🎉 LUAR BIASA!' : '❌ KURANG TEPAT!'}
              </h4>

              <div className="text-center text-xs font-bold text-amber-950 px-2 py-1 bg-amber-100 rounded-lg w-full">
                {isCorrect ? (
                  <span className="text-green-800">
                    +100 Poin! {currentQuestion.explanation}
                  </span>
                ) : (
                  <span className="text-red-800">
                    Jawaban yang benar: <strong>{currentQuestion.correctAnswer}</strong>
                  </span>
                )}
              </div>

              <GameButton
                variant="gold"
                size="md"
                fullWidth
                onClick={nextQuestion}
                iconRight={<ArrowRight className="w-5 h-5" />}
                className="mt-2 font-black uppercase text-sm"
              >
                {currentIndex + 1 < questions.length ? 'PERTANYAAN BERIKUTNYA' : 'LIHAT HASIL AKHIR'}
              </GameButton>
            </div>
          </div>
        </div>
      </GameMobileLayout>
    );
  }

  // 5. ACTIVE QUIZ PLAYING STATE
  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <GameMobileLayout>
      <div className="relative w-full h-[100dvh] flex flex-col justify-between overflow-hidden">
        {/* Dynamic Background Image according to Quiz Type */}
        <img
          src={getQuizBg()}
          alt={level.type}
          className="absolute inset-0 w-full h-full object-cover select-none pointer-events-none"
        />

        {/* Top Header Bar: Pause, Level, Timer, Lives, Score */}
        <div className="relative z-20 px-3 pt-3 flex items-center justify-between">
          <button
            onClick={togglePause}
            className="w-9 h-9 rounded-full bg-amber-950/80 border-2 border-amber-400 flex items-center justify-center text-amber-200 hover:scale-110 active:scale-95 transition-transform shadow-lg"
          >
            <Pause className="w-4 h-4" />
          </button>

          {/* Level & Question Progress */}
          <div className="bg-amber-950/85 backdrop-blur-sm border-2 border-amber-400 px-3 py-1 rounded-full shadow-lg text-center">
            <span className="text-yellow-200 font-extrabold text-xs tracking-wide">
              {level.title} • Soal {currentIndex + 1}/{questions.length}
            </span>
          </div>

          {/* Status indicators */}
          <div className="flex items-center gap-1.5">
            {/* Timer */}
            <div
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full border-2 shadow-lg backdrop-blur-sm ${
                timer <= 5
                  ? 'bg-red-900/90 border-red-400 text-white animate-pulse'
                  : 'bg-amber-950/80 border-amber-400 text-yellow-200'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span className="text-xs font-black">{timer}s</span>
            </div>

            {/* Lives */}
            <div className="flex items-center gap-0.5 bg-amber-950/80 border-2 border-amber-400 px-2 py-1 rounded-full shadow-lg">
              {Array.from({ length: 3 }).map((_, i) => (
                <Heart
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < lives
                      ? 'fill-red-500 text-red-500'
                      : 'fill-stone-600 text-stone-600'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Center Media Presentation Container */}
        <div className="relative z-10 px-6 pt-1 flex flex-col items-center">
          <div className="w-full max-w-xs">
            {level.type === 'member' && (
              <MemberSilhouetteViewer subtitle={currentQuestion.subtitle} />
            )}
            {level.type === 'song' && (
              <AudioWaveViewer isPlaying={true} />
            )}
            {level.type === 'formation' && (
              <FormationViewer formationData={currentQuestion.formationData} />
            )}
          </div>
        </div>

        {/* Lower Parchment Board with Question Prompt and 4 Answer Options */}
        <div className="relative z-10 px-5 pb-8 w-full flex flex-col items-center">
          <div className="w-full max-w-xs bg-amber-50/95 backdrop-blur-md p-3.5 rounded-2xl border-2 border-amber-500 shadow-2xl flex flex-col gap-2">
            {/* Question prompt */}
            <h3 className="font-display font-black text-amber-950 text-xs md:text-sm text-center leading-snug">
              {currentQuestion.prompt}
            </h3>

            {/* Options Grid */}
            <div className="flex flex-col gap-1.5 mt-1">
              {currentQuestion.options.map((option, idx) => (
                <GameAnswerOption
                  key={idx}
                  label={optionLabels[idx] || `${idx + 1}`}
                  text={option}
                  selected={selectedAnswer === option}
                  correctAnswer={currentQuestion.correctAnswer}
                  isAnswered={answerStatus !== 'idle'}
                  onClick={() => submitAnswer(option)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </GameMobileLayout>
  );
};

