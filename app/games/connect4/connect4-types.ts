export type Player = 'R' | 'Y' | null; // Red or Yellow
export type Board = Player[][];

export const ROWS = 6;
export const COLS = 7;
export const WIN_LENGTH = 4;

export interface Connect4Move {
  number: number;
  player: 'R' | 'Y';
  column: number; // 0-6
  row: number; // Where the piece landed
  timestamp?: string;
}

export interface Connect4GameState {
  board: Board;
  moves: Connect4Move[];
  currentPlayer: Player;
  winner: Player | null;
  gameOver: boolean;
  moveCount: number;
}

