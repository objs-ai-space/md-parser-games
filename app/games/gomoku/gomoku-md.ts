import { BOARD_SIZE, WIN_LENGTH, type Player, type Board, type GomokuMove, type GomokuGameState } from './gomoku-types';

export const INITIAL_MARKDOWN = `# Gomoku Game

## Game Status

**Status:** ⏳ In Progress - Current Player: **X**

**Total Moves:** 0

## Board State

|   | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| 1 |   |   |   |   |   |   |   |   |
| 2 |   |   |   |   |   |   |   |   |
| 3 |   |   |   |   |   |   |   |   |
| 4 |   |   |   |   |   |   |   |   |
| 5 |   |   |   |   |   |   |   |   |
| 6 |   |   |   |   |   |   |   |   |
| 7 |   |   |   |   |   |   |   |   |
| 8 |   |   |   |   |   |   |   |   |

## Moves

No moves yet.

---

### How to Play

- Click on a cell in the game board to make a move
- Or manually add moves in the format: \`1. X: A1\`
- Moves can include timestamps: \`1. X: A1 @ 2024-01-01 12:00:00\`
- First player to get 5 in a row (horizontal, vertical, or diagonal) wins!
`;

export function parseMovesFromMarkdown(markdown: string): GomokuMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: GomokuMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. X: A1 @ 2024-01-01 12:00:00" or "1. X: A1"
    const moveMatch = line.match(/^(\d+)\.\s*([XO]):\s*([A-H])(\d+)(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const player = moveMatch[2].toUpperCase() as 'X' | 'O';
      const col = moveMatch[3].charCodeAt(0) - 65;
      const row = parseInt(moveMatch[4]) - 1;
      const timestamp = moveMatch[5]?.trim();

      if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
        moves.push({
          number: parseInt(moveMatch[1]),
          player,
          row,
          col,
          notation: `${moveMatch[3]}${moveMatch[4]}`,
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
      if (cell === 'X') return ' X ';
      if (cell === 'O') return ' O ';
      return '   ';
    }).join('|');
    return `| ${rowIndex + 1} |${cells}|`;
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
    status += `🎉 Player ${winner} wins!`;
  } else if (gameOver) {
    status += '🤝 Draw - Board is full';
  } else {
    status += `⏳ In Progress - Current Player: **${currentPlayer}**`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateMoveHistory(moves: GomokuMove[]): string {
  if (moves.length === 0) {
    return 'No moves yet.';
  }

  return moves.map(move => {
    const timestamp = move.timestamp 
      ? ` @ ${move.timestamp}`
      : '';
    return `${move.number}. ${move.player}: ${move.notation}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  board: Board,
  moves: GomokuMove[],
  currentPlayer: Player,
  winner: Player | null,
  gameOver: boolean
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(currentPlayer, winner, gameOver, moveCount);
  const boardTable = generateBoardTable(board);
  const moveHistory = generateMoveHistory(moves);

  return `# Gomoku Game

## Game Status

${status}

## Board State

${boardTable}

## Moves

${moveHistory}

---

### How to Play

- Click on a cell in the game board to make a move
- Or manually add moves in the format: \`1. X: A1\`
- Moves can include timestamps: \`1. X: A1 @ 2024-01-01 12:00:00\`
- First player to get 5 in a row (horizontal, vertical, or diagonal) wins!
`;
}

export function parseGameStateFromMarkdown(markdown: string): GomokuGameState {
  const moves = parseMovesFromMarkdown(markdown);
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  moves.forEach(move => {
    if (board[move.row][move.col] === null) {
      board[move.row][move.col] = move.player;
    }
  });

  const lastPlayer = moves.length > 0 ? moves[moves.length - 1].player : null;
  const currentPlayer = lastPlayer === 'X' ? 'O' : 'X';

  // Check for winner
  const winner = checkWinner(board);
  const gameOver = winner !== null || moves.length === BOARD_SIZE * BOARD_SIZE;

  return {
    board,
    moves,
    currentPlayer: moves.length === 0 ? 'X' : currentPlayer,
    winner,
    gameOver,
    moveCount: moves.length,
  };
}

function checkWinner(board: Board): Player | null {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const player = board[row][col];
      if (!player) continue;

      // Check horizontal
      if (col <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row][col + i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check vertical
      if (row <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check diagonal (top-left to bottom-right)
      if (row <= BOARD_SIZE - WIN_LENGTH && col <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col + i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check diagonal (top-right to bottom-left)
      if (row <= BOARD_SIZE - WIN_LENGTH && col >= WIN_LENGTH - 1) {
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

