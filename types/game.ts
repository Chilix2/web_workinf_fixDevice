// Game Types for React Native
export type DuelMode = 'free' | 'boost';
export type RoundType = 'design' | 'trivia';
export type GameState = 'intro' | 'playing' | 'complete';

export interface ClothingItem {
  id: string;
  name: string;
  imageUrl: string;
  designer: string;
  style: string;
}

export interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  category: string;
}

export interface GameRound {
  type: RoundType;
  index: number;
  data?: ClothingItem[] | TriviaQuestion;
}

export interface GameSession {
  id: string;
  mode: DuelMode;
  currentRound: number;
  score: number;
  selectedClothing: string[];
  triviaAnswers: number[];
  timeLeft: number;
  isTriviaRound: boolean;
  boostActive: boolean;
  boostUntil?: Date;
}

// Game Constants
export const TRIVIA_SECONDS = 12;
export const BOOST_MULTIPLIER = 5;
export const TOTAL_ROUNDS = 12;
export const CLOTHING_ROUNDS = 8;
export const TRIVIA_ROUNDS = 4;

// MOQ Types
export type MoqStatus = 'almost_finished' | 'buy_now' | 'last_call' | 'last_season';
export type LifecycleStatus = 'pre_order' | 'in_production' | 'ready' | 'sold_out';

export interface DesignItem {
  id: string;
  title: string;
  imageUrl: string;
  designer: string;
  progress: number;
  timeLeft: string;
  upvotes: number;
  type: string;
  style: string;
  status: MoqStatus;
  lifecycle: LifecycleStatus;
}

export interface SortOption {
  label: string;
  value: string;
}

// Tour Types
export interface TourStep {
  id: string;
  title: string;
  description: string;
  targetId?: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

// Activity Types
export interface ActivitySection {
  id: string;
  title: string;
  icon: string;
  items: DesignItem[];
}

export interface UserActivity {
  currentPreOrders: DesignItem[];
  mustHave: DesignItem[];
  readyForPreOrder: DesignItem[];
  upvotedItems: DesignItem[];
}
