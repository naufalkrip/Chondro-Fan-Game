export type GameMode = 'all' | 'song' | 'player' | 'formation';

export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  id: string;
  type: 'song' | 'player' | 'formation';
  question: string;
  options?: string[];
  correctAnswer: string;
  points: number;
  difficulty: Difficulty;
  timeLimit: number;
  clue?: string;
  media?: string; // Audio file URL or Image URL
  explanation?: string;
  active: boolean;
  // Extra fields for song mode
  artist?: string;
  startTime?: number; // audio playback start in seconds
  duration?: number;  // audio playback snippet length in seconds
  // Extra fields for player mode
  playerId?: string;
  // Extra fields for formation mode
  formationId?: string;
}

export interface Player {
  id: string;
  name: string;
  photo: string;
  division: 'Brass' | 'Percussion' | 'Color Guard' | 'Pit Instrument' | 'Field Commander';
  section: 'Trumpet' | 'Mellophone' | 'Euphonium' | 'Tuba' | 'Snare' | 'Quint' | 'Bass Drum' | 'Cymbal' | 'Flag' | 'Rifle' | 'Marimba' | 'Conductor';
  year: string;
  clue: string;
  active: boolean;
}

export interface FormationPosition {
  id: string;
  slotName: string;
  x: number; // grid row 0-based or percentage
  y: number; // grid col 0-based or percentage
  requiredPlayerId: string;
}

export interface Formation {
  id: string;
  name: string;
  description: string;
  positions: FormationPosition[];
  active: boolean;
}

export interface GameResult {
  id: string;
  playerName: string;
  score: number;
  songScore: number;
  playerScore: number;
  formationScore: number;
  correctAnswers: number;
  wrongAnswers: number;
  accuracy: number; // percentage 0-100
  maxCombo: number;
  playedAt: string; // ISO date string
  mode: GameMode;
}

export interface AdminSettings {
  gameStatus: 'OPEN' | 'CLOSED';
  randomQuestion: boolean;
  soundEffects: boolean;
  leaderboardActive: boolean;
  defaultTimer: number;
  questionsPerGame: number;
  enabledModes: {
    song: boolean;
    player: boolean;
    formation: boolean;
  };
}

export type GameStatus = 'idle' | 'starting' | 'playing' | 'answering' | 'feedback' | 'finished';
