export type CellValue = number | null;
export type Cell = {
  value: CellValue;
  isGiven: boolean; // Part of initial puzzle
  isValid: boolean; // Valid according to rules
};
export type Board = Cell[][];

export const BOARD_SIZE = 9;
export const BOX_SIZE = 3;

export interface SudokuMove {
  number: number;
  row: number;
  col: number;
  value: number;
  timestamp?: string;
}

export interface SudokuGameState {
  board: Board;
  moves: SudokuMove[];
  gameOver: boolean;
  moveCount: number;
  seed?: string; // For puzzle generation
  isValid: boolean; // Overall board validity
}

export function formatPosition(row: number, col: number): string {
  return `R${row + 1}C${col + 1}`;
}

export function parsePosition(notation: string): { row: number; col: number } | null {
  const match = notation.match(/R(\d+)C(\d+)/i);
  if (match) {
    const row = parseInt(match[1]) - 1;
    const col = parseInt(match[2]) - 1;
    if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
      return { row, col };
    }
  }
  return null;
}

