export type Stone = 'black' | 'white' | null;
export type Board = Stone[][];

export const BOARD_SIZE = 19;

export interface GoMove {
  number: number;
  player: 'black' | 'white';
  row: number;
  col: number;
  captured: number; // Number of stones captured this move
  timestamp?: string;
}

export interface GoGameState {
  board: Board;
  moves: GoMove[];
  currentPlayer: 'black' | 'white';
  winner: 'black' | 'white' | null;
  gameOver: boolean;
  moveCount: number;
  blackCaptured: number;
  whiteCaptured: number;
}

export function formatSquare(row: number, col: number): string {
  const colLetter = String.fromCharCode(65 + (col < 8 ? col : col + 1)); // Skip 'I'
  return `${colLetter}${row + 1}`;
}

export function parseSquare(notation: string): { row: number; col: number } | null {
  if (notation.length < 2 || notation.length > 3) return null;
  let col = notation.charCodeAt(0) - 65; // A=0
  if (col >= 8) col--; // Skip 'I'
  const row = parseInt(notation.substring(1)) - 1;
  if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
    return { row, col };
  }
  return null;
}

