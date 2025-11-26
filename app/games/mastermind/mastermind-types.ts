export type Color = 'R' | 'G' | 'B' | 'Y' | 'O' | 'P'; // Red, Green, Blue, Yellow, Orange, Purple
export type Code = Color[];
export type Guess = Color[];

export const CODE_LENGTH = 4;
export const MAX_ATTEMPTS = 10;
export const COLORS: Color[] = ['R', 'G', 'B', 'Y', 'O', 'P'];

export interface MastermindMove {
  number: number;
  guess: Guess;
  correctColors: number; // Correct color, any position
  correctPosition: number; // Correct color and position
  timestamp?: string;
}

export interface MastermindGameState {
  moves: MastermindMove[];
  secretCode: Code;
  gameOver: boolean;
  won: boolean;
  moveCount: number;
  maxAttempts: number;
  seed?: string; // For secret code generation
}

