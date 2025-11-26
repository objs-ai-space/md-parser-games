export type CellState = 'empty' | 'ship' | 'hit' | 'miss';
export type Board = CellState[][];
export type ShipType = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';

export const BOARD_SIZE = 10;
export const SHIP_SIZES: Record<ShipType, number> = {
  carrier: 5,
  battleship: 4,
  cruiser: 3,
  submarine: 3,
  destroyer: 2,
};

export interface Ship {
  type: ShipType;
  positions: Array<{ row: number; col: number }>;
  sunk: boolean;
}

export interface BattleshipMove {
  number: number;
  player: 'player1' | 'player2';
  row: number;
  col: number;
  result: 'hit' | 'miss';
  shipSunk?: ShipType;
  timestamp?: string;
}

export interface BattleshipGameState {
  player1Board: Board;
  player2Board: Board;
  player1Ships: Ship[];
  player2Ships: Ship[];
  moves: BattleshipMove[];
  currentPlayer: 'player1' | 'player2';
  winner: 'player1' | 'player2' | null;
  gameOver: boolean;
  moveCount: number;
  phase: 'placement' | 'playing';
  seed?: string; // For deterministic ship placement
}

export function formatCoordinate(row: number, col: number): string {
  const colLetter = String.fromCharCode(65 + col);
  return `${colLetter}${row + 1}`;
}

export function parseCoordinate(notation: string): { row: number; col: number } | null {
  if (notation.length < 2 || notation.length > 3) return null;
  const col = notation.charCodeAt(0) - 65; // A=0, J=9
  const row = parseInt(notation.substring(1)) - 1; // 1-based to 0-based
  if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
    return { row, col };
  }
  return null;
}

