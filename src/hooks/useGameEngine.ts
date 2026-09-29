import { useState, useEffect, useCallback, useRef } from 'react';
import { Question, GameStatus, GameMode, GameResult } from '../types/game';
import { questionService } from '../services/questionService';
import { leaderboardService } from '../services/leaderboardService';
import { audioEngine } from '../services/audioService';
import confetti from 'canvas-confetti';

interface UseGameEngineProps {
  playerName: string;
  mode: GameMode;
  onFinish?: (result: GameResult) => void;
}

export const useGameEngine = ({ playerName, mode }: UseGameEngineProps) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [gameStatus, setGameStatus] = useState<GameStatus>('idle');

  // Scores and stats
  const [score, setScore] = useState<number>(0);
  const [songScore, setSongScore] = useState<number>(0);
  const [playerScore, setPlayerScore] = useState<number>(0);
  const [formationScore, setFormationScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [correctAnswers, setCorrectAnswers] = useState<number>(0);
  const [wrongAnswers, setWrongAnswers] = useState<number>(0);

  // Current Question State
  const [timeRemaining, setTimeRemaining] = useState<number>(20);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [usedClue, setUsedClue] = useState<boolean>(false);
  const [pointGained, setPointGained] = useState<number | null>(null);
  const [gameResult, setGameResult] = useState<GameResult | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const currentQuestion = questions[currentIndex] || null;

  // Load questions for the game
  useEffect(() => {
    const loadQuestions = async () => {
      setGameStatus('starting');
      const loaded = await questionService.getQuestionsByMode(mode);
      
      // Shuffle if multiple questions available
      const shuffled = [...loaded].sort(() => 0.5 - Math.random());
      setQuestions(shuffled);
      setGameStatus('idle');
    };
    loadQuestions();
  }, [mode]);

  // Handle Game Finish
  const finishGame = useCallback(async (
    finalScore: number,
    finalSong: number,
    finalPlayer: number,
    finalForm: number,
    finalCorrect: number,
    finalWrong: number,
    finalMaxCombo: number
  ) => {
    setGameStatus('finished');
    audioEngine.playGameComplete();
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });

    const totalQuestions = finalCorrect + finalWrong;
    const accuracy = totalQuestions > 0 ? Math.round((finalCorrect / totalQuestions) * 100) : 0;

    const resultData: Omit<GameResult, 'id' | 'playedAt'> = {
      playerName: playerName || 'Fans Chondro',
      score: finalScore,
      songScore: finalSong,
      playerScore: finalPlayer,
      formationScore: finalForm,
      correctAnswers: finalCorrect,
      wrongAnswers: finalWrong,
      accuracy,
      maxCombo: finalMaxCombo,
      mode
    };

    const savedResult = await leaderboardService.addGameResult(resultData);
    setGameResult(savedResult);
  }, [playerName, mode]);

  // Move to next question or finish
  const nextQuestion = useCallback(() => {
    audioEngine.stopSongAudio();
    setSelectedAnswer(null);
    setIsCorrect(null);
    setUsedClue(false);
    setPointGained(null);

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setGameStatus('playing');
    } else {
      finishGame(score, songScore, playerScore, formationScore, correctAnswers, wrongAnswers, maxCombo);
    }
  }, [currentIndex, questions.length, score, songScore, playerScore, formationScore, correctAnswers, wrongAnswers, maxCombo, finishGame]);

  // Handle Answer Validation (called by user selecting an option or submitting a formation)
  const submitAnswer = useCallback((answer: string, customPoints?: number) => {
    if (gameStatus !== 'playing' || !currentQuestion) return;

    if (timerRef.current) clearInterval(timerRef.current);
    audioEngine.stopSongAudio();
    setSelectedAnswer(answer);
    setGameStatus('answering');

    const correct = answer.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase();
    setIsCorrect(correct);

    if (correct) {
      audioEngine.playCorrect();
      confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });

      // Combo update
      const newCombo = combo + 1;
      setCombo(newCombo);
      if (newCombo > maxCombo) setMaxCombo(newCombo);
      audioEngine.playCombo(newCombo);

      // Score calculation
      const basePoints = customPoints !== undefined ? customPoints : currentQuestion.points;
      const speedRatio = timeRemaining / (currentQuestion.timeLimit || 20);
      const speedBonus = Math.round(50 * speedRatio);
      const cluePenalty = usedClue ? 25 : 0;
      const comboMultiplier = newCombo >= 4 ? 1.5 : newCombo >= 3 ? 1.3 : newCombo >= 2 ? 1.2 : 1;

      const totalEarned = Math.max(10, Math.round((basePoints + speedBonus - cluePenalty) * comboMultiplier));
      setPointGained(totalEarned);

      setScore(prev => prev + totalEarned);
      setCorrectAnswers(prev => prev + 1);

      if (currentQuestion.type === 'song') setSongScore(prev => prev + totalEarned);
      else if (currentQuestion.type === 'player') setPlayerScore(prev => prev + totalEarned);
      else if (currentQuestion.type === 'formation') setFormationScore(prev => prev + totalEarned);
    } else {
      audioEngine.playWrong();
      setCombo(0);
      setWrongAnswers(prev => prev + 1);
      setPointGained(0);
    }

    setGameStatus('feedback');

    // Wait 1.8 seconds feedback state before advancing
    setTimeout(() => {
      nextQuestion();
    }, 1800);
  }, [gameStatus, currentQuestion, combo, maxCombo, timeRemaining, usedClue, nextQuestion]);

  // Timer Tick Logic
  useEffect(() => {
    if (gameStatus === 'playing' && currentQuestion) {
      setTimeRemaining(currentQuestion.timeLimit || 20);

      timerRef.current = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            // Time up -> trigger wrong answer auto submission
            submitAnswer('__TIME_UP__');
            return 0;
          }
          if (prev <= 5) {
            audioEngine.playTimeWarning();
          } else {
            audioEngine.playTick();
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameStatus, currentQuestion, submitAnswer]);

  // Start Game
  const startGame = () => {
    if (questions.length === 0) return;
    setScore(0);
    setSongScore(0);
    setPlayerScore(0);
    setFormationScore(0);
    setCombo(0);
    setMaxCombo(0);
    setCorrectAnswers(0);
    setWrongAnswers(0);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setUsedClue(false);
    setGameStatus('playing');
  };

  // Clue toggle
  const triggerClue = () => {
    if (!usedClue && currentQuestion?.clue) {
      setUsedClue(true);
      audioEngine.playClick();
    }
  };

  return {
    questions,
    currentQuestion,
    currentIndex,
    totalQuestions: questions.length,
    gameStatus,
    score,
    songScore,
    playerScore,
    formationScore,
    combo,
    maxCombo,
    correctAnswers,
    wrongAnswers,
    timeRemaining,
    selectedAnswer,
    isCorrect,
    usedClue,
    pointGained,
    gameResult,
    startGame,
    submitAnswer,
    triggerClue,
    nextQuestion
  };
};
