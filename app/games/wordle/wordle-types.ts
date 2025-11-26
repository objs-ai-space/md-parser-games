export type FeedbackColor = 'green' | 'yellow' | 'gray';
export type Feedback = FeedbackColor[];

export interface WordleMove {
  number: number;
  guess: string;
  feedback: Feedback;
  timestamp?: string;
}

export interface WordleGameState {
  guesses: WordleMove[];
  targetWord: string;
  gameOver: boolean;
  won: boolean;
  moveCount: number;
  maxAttempts: number;
  seed?: string; // For target word selection
}

export const WORD_LENGTH = 5;
export const MAX_ATTEMPTS = 6;

// Common 5-letter words
export const WORD_LIST = [
  'CRANE', 'STORM', 'PLANT', 'OCEAN', 'RIVER', 'MOUNTAIN', 'FOREST', 'DESERT',
  'APPLE', 'BANANA', 'ORANGE', 'GRAPE', 'LEMON', 'PEACH', 'MANGO', 'CHERRY',
  'HOUSE', 'BUILD', 'CRAFT', 'DREAM', 'EARTH', 'FIELD', 'GLASS', 'HEART',
  'IMAGE', 'JOKER', 'KNIFE', 'LIGHT', 'MAGIC', 'NIGHT', 'OCEAN', 'PAPER',
  'QUIET', 'RIVER', 'STONE', 'TABLE', 'UNITY', 'VOICE', 'WATER', 'YOUTH',
  'ZEBRA', 'ALPHA', 'BRAVE', 'CLOUD', 'DANCE', 'EAGLE', 'FLAME', 'GHOST',
  'HAPPY', 'IVORY', 'JAZZY', 'KNEEL', 'LEMON', 'MUSIC', 'NOVEL', 'OPERA',
  'PEACE', 'QUICK', 'ROBOT', 'SMILE', 'TIGER', 'ULTRA', 'VIVID', 'WALTZ',
  'XENON', 'YACHT', 'ZONAL', 'ABOUT', 'BEGIN', 'CLEAN', 'DREAM', 'EARLY',
  'FINAL', 'GREEN', 'HEART', 'IMAGE', 'JUDGE', 'KNIFE', 'LIGHT', 'MAGIC',
  'NIGHT', 'OCEAN', 'PAPER', 'QUIET', 'RIVER', 'STONE', 'TABLE', 'UNITY',
  'VOICE', 'WATER', 'YOUTH', 'ZEBRA'
].filter(word => word.length === WORD_LENGTH);

