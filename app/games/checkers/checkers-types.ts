export type PieceColor = 'white' | 'black';
export type PieceType = 'regular' | 'king';
export type Piece = { color: PieceColor; type: PieceType } | null;
export type Board = Piece[][];

export const BOARD_SIZE = 8;

export interface CheckersMove {
  number: number;
  player: PieceColor;
  from: string; // e.g., "A3"
  to: string; // e.g., "B4"
  captured?: string; // e.g., "C5" if a piece was captured
  promoted?: boolean; // If piece became a king
  timestamp?: string;
}

export interface CheckersGameState {
  board: Board;
  moves: CheckersMove[];
  currentPlayer: PieceColor;
  winner: PieceColor | null;
  gameOver: boolean;
  moveCount: number;
}

export function createInitialBoard(): Board {
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  // Place white pieces (top 3 rows)
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { color: 'white', type: 'regular' };
      }
    }
  }
  
  // Place black pieces (bottom 3 rows)
  for (let row = 5; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if ((row + col) % 2 === 1) {
        board[row][col] = { color: 'black', type: 'regular' };
      }
    }
  }
  
  return board;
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

export function formatSquare(row: number, col: number): string {
  const colLetter = String.fromCharCode(65 + col);
  return `${colLetter}${row + 1}`;
}

