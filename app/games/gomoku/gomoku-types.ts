export type Player = 'X' | 'O' | null;
export type Board = Player[][];

export const BOARD_SIZE = 8;
export const WIN_LENGTH = 5;

export interface GomokuMove {
  number: number;
  player: 'X' | 'O';
  row: number;
  col: number;
  notation: string;
  timestamp?: string;
}

export interface GomokuGameState {
  board: Board;
  moves: GomokuMove[];
  currentPlayer: Player;
  winner: Player | null;
  gameOver: boolean;
  moveCount: number;
}

