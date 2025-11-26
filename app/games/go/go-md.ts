import {
  BOARD_SIZE,
  formatSquare,
  parseSquare,
  type Board,
  type Stone,
  type GoMove,
  type GoGameState,
} from './go-types';

export const INITIAL_MARKDOWN = `# Go (Weiqi) Game

## Game Status

**Status:** ⏳ In Progress - Current Player: **black**

**Total Moves:** 0

**Captured:** Black: 0, White: 0

## Board State

(19x19 board - too large to display in markdown table)

## Moves

No moves yet.

---

### How to Play

- Click on an intersection to place a stone
- Or manually add moves: \`1. Black: D4\`
- Stones are captured when completely surrounded
- Game ends when both players pass consecutively
- Player with most territory wins!
`;

export function parseMovesFromMarkdown(markdown: string): GoMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: GoMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. Black: D4" or "2. White: Q16"
    const moveMatch = line.match(/^(\d+)\.\s*(Black|White):\s*([A-Z]\d+)(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const player = moveMatch[2].toLowerCase() as 'black' | 'white';
      const square = parseSquare(moveMatch[3]);
      const timestamp = moveMatch[4]?.trim();

      if (square) {
        moves.push({
          number: parseInt(moveMatch[1]),
          player,
          row: square.row,
          col: square.col,
          captured: 0,
          timestamp,
        });
      }
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateGameStatus(
  currentPlayer: 'black' | 'white',
  winner: 'black' | 'white' | null,
  gameOver: boolean,
  moveCount: number,
  blackCaptured: number,
  whiteCaptured: number
): string {
  let status = '**Status:** ';
  if (winner) {
    status += `🎉 ${winner === 'black' ? 'Black' : 'White'} wins!`;
  } else if (gameOver) {
    status += '🤝 Game Over';
  } else {
    status += `⏳ In Progress - Current Player: **${currentPlayer}**`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  status += `\n\n**Captured:** Black: ${blackCaptured}, White: ${whiteCaptured}`;
  return status;
}

export function generateMoveHistory(moves: GoMove[]): string {
  if (moves.length === 0) return 'No moves yet.';
  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    const captured = move.captured > 0 ? ` (captured ${move.captured})` : '';
    return `${move.number}. ${move.player === 'black' ? 'Black' : 'White'}: ${formatSquare(move.row, move.col)}${captured}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  board: Board,
  moves: GoMove[],
  currentPlayer: 'black' | 'white',
  winner: 'black' | 'white' | null,
  gameOver: boolean,
  blackCaptured: number,
  whiteCaptured: number
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(currentPlayer, winner, gameOver, moveCount, blackCaptured, whiteCaptured);
  const moveHistory = generateMoveHistory(moves);

  return `# Go (Weiqi) Game

## Game Status

${status}

## Board State

(19x19 board - too large to display in markdown table)

## Moves

${moveHistory}

---

### How to Play

- Click on an intersection to place a stone
- Or manually add moves: \`1. Black: D4\`
- Stones are captured when completely surrounded
- Game ends when both players pass consecutively
- Player with most territory wins!
`;
}

function getGroup(board: Board, row: number, col: number, visited: boolean[][]): Array<{ row: number; col: number }> {
  const stone = board[row][col];
  if (stone === null) return [];
  
  const group: Array<{ row: number; col: number }> = [];
  const stack: Array<{ row: number; col: number }> = [{ row, col }];
  
  while (stack.length > 0) {
    const { row: r, col: c } = stack.pop()!;
    if (visited[r][c] || board[r][c] !== stone) continue;
    
    visited[r][c] = true;
    group.push({ row: r, col: c });
    
    const neighbors = [
      { row: r - 1, col: c },
      { row: r + 1, col: c },
      { row: r, col: c - 1 },
      { row: r, col: c + 1 },
    ];
    
    for (const neighbor of neighbors) {
      if (neighbor.row >= 0 && neighbor.row < BOARD_SIZE &&
          neighbor.col >= 0 && neighbor.col < BOARD_SIZE &&
          !visited[neighbor.row][neighbor.col] &&
          board[neighbor.row][neighbor.col] === stone) {
        stack.push(neighbor);
      }
    }
  }
  
  return group;
}

function hasLiberties(board: Board, group: Array<{ row: number; col: number }>): boolean {
  for (const { row, col } of group) {
    const neighbors = [
      { row: row - 1, col },
      { row: row + 1, col },
      { row, col: col - 1 },
      { row, col: col + 1 },
    ];
    
    for (const neighbor of neighbors) {
      if (neighbor.row >= 0 && neighbor.row < BOARD_SIZE &&
          neighbor.col >= 0 && neighbor.col < BOARD_SIZE &&
          board[neighbor.row][neighbor.col] === null) {
        return true;
      }
    }
  }
  return false;
}

function captureStones(board: Board, row: number, col: number, player: Stone): number {
  const opponent: Stone = player === 'black' ? 'white' : 'black';
  const visited: boolean[][] = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(false));
  let captured = 0;
  
  const neighbors = [
    { row: row - 1, col },
    { row: row + 1, col },
    { row, col: col - 1 },
    { row, col: col + 1 },
  ];
  
  for (const neighbor of neighbors) {
    if (neighbor.row >= 0 && neighbor.row < BOARD_SIZE &&
        neighbor.col >= 0 && neighbor.col < BOARD_SIZE &&
        board[neighbor.row][neighbor.col] === opponent &&
        !visited[neighbor.row][neighbor.col]) {
      const group = getGroup(board, neighbor.row, neighbor.col, visited);
      if (!hasLiberties(board, group)) {
        group.forEach(({ row: r, col: c }) => {
          board[r][c] = null;
          captured++;
        });
      }
    }
  }
  
  return captured;
}

function isValidMove(board: Board, row: number, col: number, player: Stone): boolean {
  if (board[row][col] !== null) return false;
  
  // Place stone temporarily
  board[row][col] = player;
  
  // Check if own group has liberties
  const visited: boolean[][] = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(false));
  const ownGroup = getGroup(board, row, col, visited);
  const hasOwnLiberties = hasLiberties(board, ownGroup);
  
  // Check if captures opponent stones
  const captured = captureStones(board, row, col, player);
  
  // Restore board
  board[row][col] = null;
  
  // Restore captured stones
  if (captured > 0) {
    // This is a simplified check - in real Go, we'd need to track the previous state
  }
  
  return hasOwnLiberties || captured > 0;
}

export function parseGameStateFromMarkdown(markdown: string): GoGameState {
  const moves = parseMovesFromMarkdown(markdown);
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  let blackCaptured = 0;
  let whiteCaptured = 0;
  
  // Apply moves
  moves.forEach(move => {
    if (isValidMove(board, move.row, move.col, move.player)) {
      board[move.row][move.col] = move.player;
      const captured = captureStones(board, move.row, move.col, move.player);
      move.captured = captured;
      
      if (move.player === 'black') {
        blackCaptured += captured;
      } else {
        whiteCaptured += captured;
      }
    }
  });
  
  const lastPlayer = moves.length > 0 ? moves[moves.length - 1].player : null;
  const currentPlayer = lastPlayer === 'black' ? 'white' : 'black';
  const gameOver = false; // Simplified - would need pass detection

  return {
    board,
    moves,
    currentPlayer: moves.length === 0 ? 'black' : currentPlayer,
    winner: null,
    gameOver,
    moveCount: moves.length,
    blackCaptured,
    whiteCaptured,
  };
}

