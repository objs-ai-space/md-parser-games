export type Player = 'black' | 'white';
export type Square = Player | null;
export type Board = Square[][];

export const BOARD_SIZE = 8;

export interface ReversiMove {
  number: number;
  player: Player;
  row: number;
  col: number;
  flipped: Array<{ row: number; col: number }>; // Squares that were flipped
  timestamp?: string;
}

export interface ReversiGameState {
  board: Board;
  moves: ReversiMove[];
  currentPlayer: Player;
  winner: Player | null;
  gameOver: boolean;
  moveCount: number;
  blackScore: number;
  whiteScore: number;
}

export function createInitialBoard(): Board {
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  // Initial setup: 4 pieces in center
  const center = BOARD_SIZE / 2;
  board[center - 1][center - 1] = 'white';
  board[center - 1][center] = 'black';
  board[center][center - 1] = 'black';
  board[center][center] = 'white';
  
  return board;
}

export function formatSquare(row: number, col: number): string {
  const colLetter = String.fromCharCode(65 + col);
  return `${colLetter}${row + 1}`;
}

export function parseSquare(notation: string): { row: number; col: number } | null {
  if (notation.length !== 2) return null;
  const col = notation.charCodeAt(0) - 65; // A=0, H=7
  const row = parseInt(notation[1]) - 1; // 1-based to 0-based
  if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
    return { row, col };
  }
  return null;
}

