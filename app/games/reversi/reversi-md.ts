import {
  BOARD_SIZE,
  createInitialBoard,
  formatSquare,
  parseSquare,
  type Board,
  type Player,
  type ReversiMove,
  type ReversiGameState,
} from './reversi-types';

export const INITIAL_MARKDOWN = `# Reversi (Othello) Game

## Game Status

**Status:** ⏳ In Progress - Current Player: **black**

**Total Moves:** 0

**Scores:** Black: 2, White: 2

## Board State

|   | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| 8 |   |   |   |   |   |   |   |   |
| 7 |   |   |   |   |   |   |   |   |
| 6 |   |   |   |   |   |   |   |   |
| 5 |   |   | ⚫ | ⚪ |   |   |   |   |
| 4 |   |   | ⚪ | ⚫ |   |   |   |   |
| 3 |   |   |   |   |   |   |   |   |
| 2 |   |   |   |   |   |   |   |   |
| 1 |   |   |   |   |   |   |   |   |

## Moves

No moves yet.

---

### How to Play

- Click on a valid square to place your piece
- Or manually add moves in the format: \`1. Black: D3\`
- Pieces will automatically flip when placed
- Game ends when no valid moves remain
- Player with most pieces wins!
`;

export function parseMovesFromMarkdown(markdown: string): ReversiMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: ReversiMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. Black: D3" or "1. Black: D3 @ timestamp"
    const moveMatch = line.match(/^(\d+)\.\s*(Black|White):\s*([A-H]\d+)(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const player = moveMatch[2].toLowerCase() as Player;
      const square = parseSquare(moveMatch[3]);
      const timestamp = moveMatch[4]?.trim();

      if (square) {
        moves.push({
          number: parseInt(moveMatch[1]),
          player,
          row: square.row,
          col: square.col,
          flipped: [], // Will be calculated when applying moves
          timestamp,
        });
      }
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
      if (cell === 'black') return ' ⚫ ';
      if (cell === 'white') return ' ⚪ ';
      return '   ';
    }).join('|');
    const rowNumber = BOARD_SIZE - rowIndex; // 8-1 (top to bottom)
    return `| ${rowNumber} |${cells}|`;
  });

  return [header, separator, ...rows].join('\n');
}

export function generateGameStatus(
  currentPlayer: Player,
  winner: Player | null,
  gameOver: boolean,
  moveCount: number,
  blackScore: number,
  whiteScore: number
): string {
  let status = '**Status:** ';
  if (winner) {
    status += `🎉 ${winner === 'black' ? 'Black' : 'White'} wins!`;
  } else if (gameOver) {
    status += '🤝 Draw';
  } else {
    status += `⏳ In Progress - Current Player: **${currentPlayer}**`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  status += `\n\n**Scores:** Black: ${blackScore}, White: ${whiteScore}`;
  return status;
}

export function generateMoveHistory(moves: ReversiMove[]): string {
  if (moves.length === 0) return 'No moves yet.';
  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    const playerName = move.player === 'black' ? 'Black' : 'White';
    return `${move.number}. ${playerName}: ${formatSquare(move.row, move.col)}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  board: Board,
  moves: ReversiMove[],
  currentPlayer: Player,
  winner: Player | null,
  gameOver: boolean,
  blackScore: number,
  whiteScore: number
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(currentPlayer, winner, gameOver, moveCount, blackScore, whiteScore);
  const boardTable = generateBoardTable(board);
  const moveHistory = generateMoveHistory(moves);

  return `# Reversi (Othello) Game

## Game Status

${status}

## Board State

${boardTable}

## Moves

${moveHistory}

---

### How to Play

- Click on a valid square to place your piece
- Or manually add moves in the format: \`1. Black: D3\`
- Pieces will automatically flip when placed
- Game ends when no valid moves remain
- Player with most pieces wins!
`;
}

export function getFlippedSquares(board: Board, row: number, col: number, player: Player): Array<{ row: number; col: number }> {
  const flipped: Array<{ row: number; col: number }> = [];
  const opponent: Player = player === 'black' ? 'white' : 'black';
  const directions = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];

  for (const [dr, dc] of directions) {
    const toFlip: Array<{ row: number; col: number }> = [];
    let r = row + dr;
    let c = col + dc;

    while (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === opponent) {
      toFlip.push({ row: r, col: c });
      r += dr;
      c += dc;
    }

    if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE && board[r][c] === player && toFlip.length > 0) {
      flipped.push(...toFlip);
    }
  }

  return flipped;
}

function isValidMove(board: Board, row: number, col: number, player: Player): boolean {
  if (board[row][col] !== null) return false;
  return getFlippedSquares(board, row, col, player).length > 0;
}

function applyMove(board: Board, move: ReversiMove): void {
  board[move.row][move.col] = move.player;
  move.flipped.forEach(({ row, col }) => {
    board[row][col] = move.player;
  });
}

function calculateScores(board: Board): { black: number; white: number } {
  let black = 0;
  let white = 0;
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col] === 'black') black++;
      if (board[row][col] === 'white') white++;
    }
  }
  
  return { black, white };
}

function hasValidMoves(board: Board, player: Player): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (isValidMove(board, row, col, player)) {
        return true;
      }
    }
  }
  return false;
}

export function parseGameStateFromMarkdown(markdown: string): ReversiGameState {
  const moves = parseMovesFromMarkdown(markdown);
  const board = createInitialBoard();
  
  // Apply moves to board
  moves.forEach(move => {
    const flipped = getFlippedSquares(board, move.row, move.col, move.player);
    move.flipped = flipped;
    applyMove(board, move);
  });

  const lastPlayer = moves.length > 0 ? moves[moves.length - 1].player : null;
  const currentPlayer = lastPlayer === 'black' ? 'white' : 'black';
  
  const scores = calculateScores(board);
  const blackCanMove = hasValidMoves(board, 'black');
  const whiteCanMove = hasValidMoves(board, 'white');
  const gameOver = !blackCanMove && !whiteCanMove;
  
  let winner: Player | null = null;
  if (gameOver) {
    if (scores.black > scores.white) winner = 'black';
    else if (scores.white > scores.black) winner = 'white';
  }

  return {
    board,
    moves,
    currentPlayer: moves.length === 0 ? 'black' : (blackCanMove && currentPlayer === 'black' ? 'black' : whiteCanMove ? 'white' : currentPlayer),
    winner,
    gameOver,
    moveCount: moves.length,
    blackScore: scores.black,
    whiteScore: scores.white,
  };
}

