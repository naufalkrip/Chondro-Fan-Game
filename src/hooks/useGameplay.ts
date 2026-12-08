import { useState, useEffect, useCallback, useRef } from 'react';
import type { QuizQuestion, LevelInfo } from '../types/adventure';
import { adventureService } from '../services/adventureService';

export interface GameplayState {
  questions: QuizQuestion[];
  currentIndex: number;
  currentQuestion: QuizQuestion | null;
  score: number;
  lives: number;
  maxLives: number;
  timer: number;
  maxTimer: number;
  isTimerRunning: boolean;
  isPaused: boolean;
  selectedAnswer: string | null;
  answerStatus: 'idle' | 'correct' | 'wrong';
  isGameOver: boolean;
  isLevelComplete: boolean;
  starsEarned: number;
  correctCount: number;
  wrongCount: number;
}

export function useGameplay(level: LevelInfo | null) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timer, setTimer] = useState(30);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [isGameOver, setIsGameOver] = useState(false);
  const [isLevelComplete, setIsLevelComplete] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);

  const maxTimer = 30;
  const maxLives = 3;
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize questions
  useEffect(() => {
    if (level) {
      const qList = adventureService.getQuestionsForLevel(level.id);
      setQuestions(qList);
      setCurrentIndex(0);
      setScore(0);
      setLives(3);
      setTimer(30);
      setIsTimerRunning(true);
      setIsPaused(false);
      setSelectedAnswer(null);
      setAnswerStatus('idle');
      setIsGameOver(false);
      setIsLevelComplete(false);
      setCorrectCount(0);
      setWrongCount(0);
    }
  }, [level]);

  // Countdown timer loop
  useEffect(() => {
    if (isTimerRunning && !isPaused && answerStatus === 'idle') {
      timerRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerRunning, isPaused, answerStatus]);

  const currentQuestion = questions[currentIndex] || null;

  // Timeout handler
  const handleTimeout = () => {
    setAnswerStatus('wrong');
    setWrongCount(w => w + 1);
    setLives(l => {
      const newLives = l - 1;
      if (newLives <= 0) {
        setIsGameOver(true);
      }
      return Math.max(0, newLives);
    });
  };

  // Select an answer
  const submitAnswer = useCallback((answer: string) => {
    if (!currentQuestion || answerStatus !== 'idle') return;

    setSelectedAnswer(answer);
    const isCorrect = answer === currentQuestion.correctAnswer;

    if (isCorrect) {
      setAnswerStatus('correct');
      // Bonus points for time remaining
      const bonus = Math.floor(timer * 5);
      setScore(s => s + (currentQuestion.points || 100) + bonus);
      setCorrectCount(c => c + 1);
    } else {
      setAnswerStatus('wrong');
      setWrongCount(w => w + 1);
      setLives(l => {
        const remaining = l - 1;
        if (remaining <= 0) {
          setIsGameOver(true);
        }
        return Math.max(0, remaining);
      });
    }
  }, [currentQuestion, answerStatus, timer]);

  // Advance to next question or complete level
  const nextQuestion = useCallback(() => {
    if (isGameOver) return;

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(i => i + 1);
      setSelectedAnswer(null);
      setAnswerStatus('idle');
      setTimer(30);
      setIsTimerRunning(true);
    } else {
      // Level Completed!
      setIsLevelComplete(true);
      setIsTimerRunning(false);
      // Calculate stars based on correct answers out of total
      const totalQ = questions.length || 1;
      const ratio = correctCount / totalQ;
      let stars = 1;
      if (ratio >= 0.8) stars = 3;
      else if (ratio >= 0.5) stars = 2;

      if (level) {
        adventureService.completeLevel(level.id, stars, score);
      }
    }
  }, [currentIndex, questions.length, isGameOver, correctCount, level, score]);

  const togglePause = useCallback(() => {
    setIsPaused(p => !p);
  }, []);

  const calculateStars = (): number => {
    const totalQ = questions.length || 5;
    const ratio = correctCount / totalQ;
    if (ratio >= 0.8) return 3;
    if (ratio >= 0.5) return 2;
    if (correctCount > 0) return 1;
    return 0;
  };

  return {
    questions,
    currentIndex,
    currentQuestion,
    score,
    lives,
    maxLives,
    timer,
    maxTimer,
    isPaused,
    selectedAnswer,
    answerStatus,
    isGameOver,
    isLevelComplete,
    starsEarned: calculateStars(),
    correctCount,
    wrongCount,
    submitAnswer,
    nextQuestion,
    togglePause,
  };
}

