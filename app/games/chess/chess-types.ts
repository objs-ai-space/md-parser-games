export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type Color = 'white' | 'black';

export interface Piece {
  type: PieceType;
  color: Color;
  symbol: string;
}

export type Square = Piece | null;
export type Board = Square[][];

export interface ChessMove {
  number: number;
  white?: string; // e.g., "e4", "Nf3", "O-O" (castling)
  black?: string; // e.g., "e5", "Nc6"
  timestamp?: string;
}

export interface ChessGameState {
  board: Board;
  moves: ChessMove[];
  currentPlayer: Color;
  winner: Color | null;
  gameOver: boolean;
  moveCount: number;
  castlingRights: {
    whiteKingSide: boolean;
    whiteQueenSide: boolean;
    blackKingSide: boolean;
    blackQueenSide: boolean;
  };
  enPassantTarget: string | null; // e.g., "e6" if pawn can be captured en passant
  halfMoveClock: number; // For 50-move rule
  fullMoveNumber: number;
}

export const BOARD_SIZE = 8;

// Piece symbols for display
export const PIECE_SYMBOLS: Record<Color, Record<PieceType, string>> = {
  white: {
    pawn: '♙',
    rook: '♖',
    knight: '♘',
    bishop: '♗',
    queen: '♕',
    king: '♔',
  },
  black: {
    pawn: '♟',
    rook: '♜',
    knight: '♞',
    bishop: '♝',
    queen: '♛',
    king: '♚',
  },
};

// Initial board setup
export function createInitialBoard(): Board {
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  // Place pawns
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[1][col] = { type: 'pawn', color: 'black', symbol: PIECE_SYMBOLS.black.pawn };
    board[6][col] = { type: 'pawn', color: 'white', symbol: PIECE_SYMBOLS.white.pawn };
  }
  
  // Place other pieces
  const backRank: PieceType[] = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  
  for (let col = 0; col < BOARD_SIZE; col++) {
    board[0][col] = { type: backRank[col], color: 'black', symbol: PIECE_SYMBOLS.black[backRank[col]] };
    board[7][col] = { type: backRank[col], color: 'white', symbol: PIECE_SYMBOLS.white[backRank[col]] };
  }
  
  return board;
}

