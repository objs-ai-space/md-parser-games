import {
  ROWS,
  COLS,
  WIN_LENGTH,
  type Board,
  type Player,
  type Connect4Move,
  type Connect4GameState,
} from './connect4-types';

export const INITIAL_MARKDOWN = `# Connect 4 Game

## Game Status

**Status:** ⏳ In Progress - Current Player: **R** (Red)

**Total Moves:** 0

## Board State

|   | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| 6 |   |   |   |   |   |   |   |
| 5 |   |   |   |   |   |   |   |
| 4 |   |   |   |   |   |   |   |
| 3 |   |   |   |   |   |   |   |
| 2 |   |   |   |   |   |   |   |
| 1 |   |   |   |   |   |   |   |

## Moves

No moves yet.

---

### How to Play

- Click on a column to drop your piece
- Or manually add moves in the format: \`1. R: Column 3\`
- Moves can include timestamps: \`1. R: Column 3 @ 2024-01-01 12:00:00\`
- First player to get 4 in a row (horizontal, vertical, or diagonal) wins!
`;

export function parseMovesFromMarkdown(markdown: string): Connect4Move[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: Connect4Move[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. R: Column 3 @ timestamp" or "1. R: Column 3"
    const moveMatch = line.match(/^(\d+)\.\s*([RY]):\s*[Cc]olumn\s+(\d+)(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const player = moveMatch[2].toUpperCase() as 'R' | 'Y';
      const column = parseInt(moveMatch[3]) - 1; // Convert to 0-based
      const timestamp = moveMatch[4]?.trim();

      if (column >= 0 && column < COLS) {
        moves.push({
          number: parseInt(moveMatch[1]),
          player,
          column,
          row: -1, // Will be calculated when applying moves
          timestamp,
        });
      }
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateBoardTable(board: Board): string {
  const header = '|   | ' + Array.from({ length: COLS }, (_, i) => i + 1).join(' | ') + ' |';
  const separator = '|---|' + Array.from({ length: COLS }, () => '---').join('|') + '|';
  
  const rows = board.map((row, rowIndex) => {
    const cells = row.map(cell => {
      if (cell === 'R') return ' 🔴 ';
      if (cell === 'Y') return ' 🟡 ';
      return '   ';
    }).join('|');
    const rowNumber = ROWS - rowIndex; // 6-1 (top to bottom)
    return `| ${rowNumber} |${cells}|`;
  });

  return [header, separator, ...rows].join('\n');
}

export function generateGameStatus(
  currentPlayer: Player,
  winner: Player | null,
  gameOver: boolean,
  moveCount: number
): string {
  let status = '**Status:** ';
  if (winner) {
    const winnerName = winner === 'R' ? 'Red' : 'Yellow';
    status += `🎉 ${winnerName} wins!`;
  } else if (gameOver) {
    status += '🤝 Draw - Board is full';
  } else {
    const playerName = currentPlayer === 'R' ? 'Red' : 'Yellow';
    status += `⏳ In Progress - Current Player: **${currentPlayer}** (${playerName})`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateMoveHistory(moves: Connect4Move[]): string {
  if (moves.length === 0) {
    return 'No moves yet.';
  }

  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    const playerName = move.player === 'R' ? 'Red' : 'Yellow';
    return `${move.number}. ${move.player} (${playerName}): Column ${move.column + 1}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  board: Board,
  moves: Connect4Move[],
  currentPlayer: Player,
  winner: Player | null,
  gameOver: boolean
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(currentPlayer, winner, gameOver, moveCount);
  const boardTable = generateBoardTable(board);
  const moveHistory = generateMoveHistory(moves);

  return `# Connect 4 Game

## Game Status

${status}

## Board State

${boardTable}

## Moves

${moveHistory}

---

### How to Play

- Click on a column to drop your piece
- Or manually add moves in the format: \`1. R: Column 3\`
- Moves can include timestamps: \`1. R: Column 3 @ 2024-01-01 12:00:00\`
- First player to get 4 in a row (horizontal, vertical, or diagonal) wins!
`;
}

function dropPiece(board: Board, column: number, player: Player): number | null {
  // Find the lowest empty row in the column
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][column] === null) {
      board[row][column] = player;
      return row;
    }
  }
  return null; // Column is full
}

function checkWinner(board: Board): Player | null {
  // Check all directions: horizontal, vertical, and both diagonals
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const player = board[row][col];
      if (!player) continue;

      // Check horizontal
      if (col <= COLS - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row][col + i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check vertical
      if (row <= ROWS - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check diagonal (top-left to bottom-right)
      if (row <= ROWS - WIN_LENGTH && col <= COLS - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col + i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check diagonal (top-right to bottom-left)
      if (row <= ROWS - WIN_LENGTH && col >= WIN_LENGTH - 1) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col - i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }
    }
  }
  return null;
}

export function parseGameStateFromMarkdown(markdown: string): Connect4GameState {
  const moves = parseMovesFromMarkdown(markdown);
  const board: Board = Array(ROWS).fill(null).map(() => Array(COLS).fill(null));
  
  // Apply moves to board
  moves.forEach(move => {
    const row = dropPiece(board, move.column, move.player);
    if (row !== null) {
      move.row = row;
    }
  });

  const lastPlayer = moves.length > 0 ? moves[moves.length - 1].player : null;
  const currentPlayer = lastPlayer === 'R' ? 'Y' : 'R';

  // Check for winner
  const winner = checkWinner(board);
  const isFull = board[0].every(cell => cell !== null);
  const gameOver = winner !== null || isFull;

  return {
    board,
    moves,
    currentPlayer: moves.length === 0 ? 'R' : currentPlayer,
    winner,
    gameOver,
    moveCount: moves.length,
  };
}

