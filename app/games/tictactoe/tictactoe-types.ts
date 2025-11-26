export type Player = 'X' | 'O' | null;
export type Board = Player[][];

export const BOARD_SIZE = 3;
export const WIN_LENGTH = 3;

export interface TicTacToeMove {
  number: number;
  player: 'X' | 'O';
  row: number;
  col: number;
  timestamp?: string;
}

export interface TicTacToeGameState {
  board: Board;
  moves: TicTacToeMove[];
  currentPlayer: Player;
  winner: Player | null;
  gameOver: boolean;
  moveCount: number;
}

