import { 
  BOARD_SIZE, 
  createInitialBoard,
  type Board,
  type ChessMove,
  type ChessGameState,
  type Color,
  type Piece
} from './chess-types';

export const INITIAL_MARKDOWN = `# Chess Game

## Game Status

**Status:** ⏳ In Progress - Current Player: **white**

**Total Moves:** 0

## Board State

|   | a | b | c | d | e | f | g | h |
|---|---|---|---|---|---|---|---|---|
| 8 | ♜ | ♞ | ♝ | ♛ | ♚ | ♝ | ♞ | ♜ |
| 7 | ♟ | ♟ | ♟ | ♟ | ♟ | ♟ | ♟ | ♟ |
| 6 |   |   |   |   |   |   |   |   |
| 5 |   |   |   |   |   |   |   |   |
| 4 |   |   |   |   |   |   |   |   |
| 3 |   |   |   |   |   |   |   |   |
| 2 | ♙ | ♙ | ♙ | ♙ | ♙ | ♙ | ♙ | ♙ |
| 1 | ♖ | ♘ | ♗ | ♕ | ♔ | ♗ | ♘ | ♖ |

## Moves

No moves yet.

---

### How to Play

- Click on a piece to select it, then click on a destination square to move
- Or manually add moves in the format: \`1. e4 e5\` (white move, then black move)
- Moves can include timestamps: \`1. e4 e5 @ 2024-01-01 12:00:00\`
- Standard chess notation: e4, Nf3, O-O (castling), e8=Q (promotion)
`;

export function parseMovesFromMarkdown(markdown: string): ChessMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: ChessMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. e4 e5 @ timestamp" or "1. e4 e5" or "1. e4" (incomplete move)
    const moveMatch = line.match(/^(\d+)\.\s*(?:([^\s@]+)(?:\s+([^\s@]+))?)?(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const moveNumber = parseInt(moveMatch[1]);
      const whiteMove = moveMatch[2]?.trim();
      const blackMove = moveMatch[3]?.trim();
      const timestamp = moveMatch[4]?.trim();

      if (whiteMove || blackMove) {
        moves.push({
          number: moveNumber,
          white: whiteMove,
          black: blackMove,
          timestamp,
        });
      }
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateBoardTable(board: Board): string {
  const header = '|   | ' + Array.from({ length: BOARD_SIZE }, (_, i) => 
    String.fromCharCode(97 + i) // a-h
  ).join(' | ') + ' |';
  const separator = '|---|' + Array.from({ length: BOARD_SIZE }, () => '---').join('|') + '|';
  
  const rows = board.map((row, rowIndex) => {
    const cells = row.map(cell => {
      if (cell) return ` ${cell.symbol} `;
      return '   ';
    }).join('|');
    const rowNumber = BOARD_SIZE - rowIndex; // 8-1 (top to bottom)
    return `| ${rowNumber} |${cells}|`;
  });

  return [header, separator, ...rows].join('\n');
}

export function generateGameStatus(
  currentPlayer: Color,
  winner: Color | null,
  gameOver: boolean,
  moveCount: number
): string {
  let status = '**Status:** ';
  if (winner) {
    status += `🎉 ${winner === 'white' ? 'White' : 'Black'} wins!`;
  } else if (gameOver) {
    status += '🤝 Draw';
  } else {
    status += `⏳ In Progress - Current Player: **${currentPlayer}**`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateMoveHistory(moves: ChessMove[]): string {
  if (moves.length === 0) {
    return 'No moves yet.';
  }

  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    
    // Keep full "from-to" notation for programmatic moves, but allow standard notation
    const formatMove = (moveStr: string | undefined) => {
      if (!moveStr) return '';
      // If it's already in "from-to" format, keep it; otherwise use as-is
      return moveStr;
    };
    
    const whiteMove = formatMove(move.white);
    const blackMove = formatMove(move.black);
    
    if (whiteMove && blackMove) {
      return `${move.number}. ${whiteMove} ${blackMove}${timestamp}`;
    } else if (whiteMove) {
      return `${move.number}. ${whiteMove}${timestamp}`;
    } else if (blackMove) {
      return `${move.number}. ... ${blackMove}${timestamp}`;
    } else {
      return `${move.number}. ...${timestamp}`;
    }
  }).join('\n');
}

export function buildMarkdown(
  board: Board,
  moves: ChessMove[],
  currentPlayer: Color,
  winner: Color | null,
  gameOver: boolean
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(currentPlayer, winner, gameOver, moveCount);
  const boardTable = generateBoardTable(board);
  const moveHistory = generateMoveHistory(moves);

  return `# Chess Game

## Game Status

${status}

## Board State

${boardTable}

## Moves

${moveHistory}

---

### How to Play

- Click on a piece to select it, then click on a destination square to move
- Or manually add moves in the format: \`1. e4 e5\` (white move, then black move)
- Moves can include timestamps: \`1. e4 e5 @ 2024-01-01 12:00:00\`
- Standard chess notation: e4, Nf3, O-O (castling), e8=Q (promotion)
`;
}

function parseSquare(notation: string): { row: number; col: number } | null {
  if (notation.length !== 2) return null;
  const col = notation.charCodeAt(0) - 97; // a=0, h=7
  const row = BOARD_SIZE - parseInt(notation[1]); // 8=0, 1=7
  if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
    return { row, col };
  }
  return null;
}

function applyMoveToBoard(board: Board, from: string, to: string): void {
  const fromSquare = parseSquare(from);
  const toSquare = parseSquare(to);
  
  if (!fromSquare || !toSquare) return;
  
  const piece = board[fromSquare.row][fromSquare.col];
  if (piece) {
    board[toSquare.row][toSquare.col] = piece;
    board[fromSquare.row][fromSquare.col] = null;
  }
}

export function parseGameStateFromMarkdown(markdown: string): ChessGameState {
  const moves = parseMovesFromMarkdown(markdown);
  const board = createInitialBoard();
  
  // Apply moves to board
  moves.forEach(move => {
    if (move.white) {
      // Parse move notation: "e2-e4" format (from-to) or standard notation like "e4"
      let from: string | null = null;
      let to: string | null = null;
      
      if (move.white.includes('-')) {
        // "from-to" format
        const parts = move.white.split('-');
        if (parts.length === 2 && parts[0].length === 2 && parts[1].length === 2) {
          from = parts[0];
          to = parts[1];
        }
      } else if (move.white.length === 2) {
        // Standard notation like "e4" - we can't infer the from square without piece info
        // For now, skip moves without explicit from-to notation
        // In a full implementation, we'd need to search for the piece that can move to this square
        console.warn(`Cannot parse move "${move.white}" without from square. Use "e2-e4" format.`);
      }
      
        if (from && to) {
          applyMoveToBoard(board, from, to);
      }
    }
    
    if (move.black) {
      // Parse move notation: "e2-e4" format (from-to) or standard notation like "e4"
      let from: string | null = null;
      let to: string | null = null;
      
      if (move.black.includes('-')) {
        // "from-to" format
        const parts = move.black.split('-');
        if (parts.length === 2 && parts[0].length === 2 && parts[1].length === 2) {
          from = parts[0];
          to = parts[1];
        }
      } else if (move.black.length === 2) {
        // Standard notation like "e4" - we can't infer the from square without piece info
        console.warn(`Cannot parse move "${move.black}" without from square. Use "e2-e4" format.`);
      }
      
        if (from && to) {
          applyMoveToBoard(board, from, to);
      }
    }
  });
  
  const lastMove = moves.length > 0 ? moves[moves.length - 1] : null;
  const currentPlayer: Color = lastMove && lastMove.white && !lastMove.black ? 'black' : 'white';
  
  // Simplified game over check (would need checkmate/stalemate detection)
  const winner: Color | null = null;
  const gameOver = false;

  return {
    board,
    moves,
    currentPlayer,
    winner,
    gameOver,
    moveCount: moves.length,
    castlingRights: {
      whiteKingSide: true,
      whiteQueenSide: true,
      blackKingSide: true,
      blackQueenSide: true,
    },
    enPassantTarget: null,
    halfMoveClock: 0,
    fullMoveNumber: Math.floor(moves.length / 2) + 1,
  };
}

