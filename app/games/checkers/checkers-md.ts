import {
  BOARD_SIZE,
  createInitialBoard,
  parseSquare,
  formatSquare,
  type Board,
  type PieceColor,
  type CheckersMove,
  type CheckersGameState,
} from './checkers-types';

export const INITIAL_MARKDOWN = `# Checkers Game

## Game Status

**Status:** ⏳ In Progress - Current Player: **white**

**Total Moves:** 0

## Board State

|   | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| 8 |   | ⚫ |   | ⚫ |   | ⚫ |   | ⚫ |
| 7 | ⚫ |   | ⚫ |   | ⚫ |   | ⚫ |   |
| 6 |   | ⚫ |   | ⚫ |   | ⚫ |   | ⚫ |
| 5 |   |   |   |   |   |   |   |   |
| 4 |   |   |   |   |   |   |   |   |
| 3 | ⚪ |   | ⚪ |   | ⚪ |   | ⚪ |   |
| 2 |   | ⚪ |   | ⚪ |   | ⚪ |   | ⚪ |
| 1 | ⚪ |   | ⚪ |   | ⚪ |   | ⚪ |   |

## Moves

No moves yet.

---

### How to Play

- Click on a piece to select it, then click on a destination square
- Or manually add moves in the format: \`1. White: A3-B4\`
- Moves can include captures: \`1. White: A3-C5 (captured B4)\`
- First player to capture all opponent pieces wins!
`;

export function parseMovesFromMarkdown(markdown: string): CheckersMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: CheckersMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. White: A3-B4" or "1. White: A3-B4 (captured C5)"
    const moveMatch = line.match(/^(\d+)\.\s*(White|Black):\s*([A-H]\d+)-([A-H]\d+)(?:\s*\(captured\s+([A-H]\d+)\))?(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const player = moveMatch[2].toLowerCase() as PieceColor;
      const from = moveMatch[3];
      const to = moveMatch[4];
      const captured = moveMatch[5];
      const timestamp = moveMatch[6]?.trim();

      moves.push({
        number: parseInt(moveMatch[1]),
        player,
        from,
        to,
        captured,
        timestamp,
      });
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateBoardTable(board: Board): string {
  const header = '|   | ' + Array.from({ length: BOARD_SIZE }, (_, i) => 
    String.fromCharCode(65 + i)
  ).join(' | ') + ' |';
  const separator = '|---|' + Array.from({ length: BOARD_SIZE }, () => '---').join('|') + '|';
  
  const rows = board.map((row, rowIndex) => {
    const cells = row.map(cell => {
      if (!cell) return '   ';
      if (cell.color === 'white') {
        return cell.type === 'king' ? ' ⚪K' : ' ⚪ ';
      } else {
        return cell.type === 'king' ? ' ⚫K' : ' ⚫ ';
      }
    }).join('|');
    const rowNumber = BOARD_SIZE - rowIndex; // 8-1 (top to bottom)
    return `| ${rowNumber} |${cells}|`;
  });

  return [header, separator, ...rows].join('\n');
}

export function generateGameStatus(
  currentPlayer: PieceColor,
  winner: PieceColor | null,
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

export function generateMoveHistory(moves: CheckersMove[]): string {
  if (moves.length === 0) return 'No moves yet.';
  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    const captured = move.captured ? ` (captured ${move.captured})` : '';
    const playerName = move.player === 'white' ? 'White' : 'Black';
    return `${move.number}. ${playerName}: ${move.from}-${move.to}${captured}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  board: Board,
  moves: CheckersMove[],
  currentPlayer: PieceColor,
  winner: PieceColor | null,
  gameOver: boolean
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(currentPlayer, winner, gameOver, moveCount);
  const boardTable = generateBoardTable(board);
  const moveHistory = generateMoveHistory(moves);

  return `# Checkers Game

## Game Status

${status}

## Board State

${boardTable}

## Moves

${moveHistory}

---

### How to Play

- Click on a piece to select it, then click on a destination square
- Or manually add moves in the format: \`1. White: A3-B4\`
- Moves can include captures: \`1. White: A3-C5 (captured B4)\`
- First player to capture all opponent pieces wins!
`;
}

function isValidMove(board: Board, fromRow: number, fromCol: number, toRow: number, toCol: number, player: PieceColor): { valid: boolean; captured: string | null } {
  const piece = board[fromRow][fromCol];
  if (!piece || piece.color !== player) return { valid: false, captured: null };
  
  if (board[toRow][toCol] !== null) return { valid: false, captured: null };
  
  const rowDiff = toRow - fromRow;
  const colDiff = Math.abs(toCol - fromCol);
  
  // Must move diagonally
  if (Math.abs(rowDiff) !== colDiff) return { valid: false, captured: null };
  
  // Regular pieces can only move forward
  if (piece.type === 'regular') {
    if (player === 'white' && rowDiff < 0) return { valid: false, captured: null };
    if (player === 'black' && rowDiff > 0) return { valid: false, captured: null };
  }
  
  // Check for captures
  if (Math.abs(rowDiff) === 2) {
    const midRow = (fromRow + toRow) / 2;
    const midCol = (fromCol + toCol) / 2;
    const midPiece = board[midRow][midCol];
    if (midPiece && midPiece.color !== player) {
      return { valid: true, captured: formatSquare(midRow, midCol) };
    }
  }
  
  // Single square move
  if (Math.abs(rowDiff) === 1) {
    return { valid: true, captured: null };
  }
  
  return { valid: false, captured: null };
}

function applyMove(board: Board, move: CheckersMove): void {
  const from = parseSquare(move.from);
  const to = parseSquare(move.to);
  if (!from || !to) return;
  
  const piece = board[from.row][from.col];
  if (!piece) return;
  
  // Move piece
  board[to.row][to.col] = piece;
  board[from.row][from.col] = null;
  
  // Handle capture
  if (move.captured) {
    const captured = parseSquare(move.captured);
    if (captured) {
      board[captured.row][captured.col] = null;
    }
  }
  
  // Handle promotion
  if ((piece.color === 'white' && to.row === BOARD_SIZE - 1) || 
      (piece.color === 'black' && to.row === 0)) {
    board[to.row][to.col] = { ...piece, type: 'king' };
  }
}

function checkWinner(board: Board): PieceColor | null {
  let whiteCount = 0;
  let blackCount = 0;
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const piece = board[row][col];
      if (piece?.color === 'white') whiteCount++;
      if (piece?.color === 'black') blackCount++;
    }
  }
  
  if (whiteCount === 0) return 'black';
  if (blackCount === 0) return 'white';
  return null;
}

export function parseGameStateFromMarkdown(markdown: string): CheckersGameState {
  const moves = parseMovesFromMarkdown(markdown);
  const board = createInitialBoard();
  
  // Apply moves to board
  moves.forEach(move => {
    applyMove(board, move);
  });

  const lastPlayer = moves.length > 0 ? moves[moves.length - 1].player : null;
  const currentPlayer = lastPlayer === 'white' ? 'black' : 'white';
  const winner = checkWinner(board);
  const gameOver = winner !== null;

  return {
    board,
    moves,
    currentPlayer: moves.length === 0 ? 'white' : currentPlayer,
    winner,
    gameOver,
    moveCount: moves.length,
  };
}

