export type Player = 'player1' | 'player2';
export type Pit = number; // Number of seeds in pit

export const PITS_PER_PLAYER = 6;
export const TOTAL_PITS = PITS_PER_PLAYER * 2;
export const STORES = 2;
export const TOTAL_PITS_WITH_STORES = TOTAL_PITS + STORES;
export const INITIAL_SEEDS_PER_PIT = 4;

export interface MancalaMove {
  number: number;
  player: Player;
  pit: number; // 0-5 for each player
  timestamp?: string;
}

export interface MancalaGameState {
  pits: Pit[];
  stores: [number, number]; // [player1 store, player2 store]
  moves: MancalaMove[];
  currentPlayer: Player;
  winner: Player | null;
  gameOver: boolean;
  moveCount: number;
}

export function createInitialPits(): Pit[] {
  return Array(TOTAL_PITS).fill(INITIAL_SEEDS_PER_PIT);
}

