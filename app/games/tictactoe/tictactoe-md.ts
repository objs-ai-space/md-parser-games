import {
  BOARD_SIZE,
  WIN_LENGTH,
  type Board,
  type Player,
  type TicTacToeMove,
  type TicTacToeGameState,
} from './tictactoe-types';

export const INITIAL_MARKDOWN = `# Tic-Tac-Toe Game

## Game Status

**Status:** ⏳ In Progress - Current Player: **X**

**Total Moves:** 0

## Board State

|   | A | B | C |
|---|---|---|---|
| 1 |   |   |   |
| 2 |   |   |   |
| 3 |   |   |   |

## Moves

No moves yet.

---

### How to Play

- Click on a cell to place your mark
- Or manually add moves in the format: \`1. X: A1\`
- First player to get 3 in a row (horizontal, vertical, or diagonal) wins!
`;

export function parseMovesFromMarkdown(markdown: string): TicTacToeMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: TicTacToeMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const moveMatch = line.match(/^(\d+)\.\s*([XO]):\s*([A-C])(\d+)(?:\s*@\s*(.+))?$/i);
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
    status += '🤝 Draw';
  } else {
    status += `⏳ In Progress - Current Player: **${currentPlayer}**`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateMoveHistory(moves: TicTacToeMove[]): string {
  if (moves.length === 0) return 'No moves yet.';
  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    const colLetter = String.fromCharCode(65 + move.col);
    return `${move.number}. ${move.player}: ${colLetter}${move.row + 1}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  board: Board,
  moves: TicTacToeMove[],
  currentPlayer: Player,
  winner: Player | null,
  gameOver: boolean
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(currentPlayer, winner, gameOver, moveCount);
  const boardTable = generateBoardTable(board);
  const moveHistory = generateMoveHistory(moves);

  return `# Tic-Tac-Toe Game

## Game Status

${status}

## Board State

${boardTable}

## Moves

${moveHistory}

---

### How to Play

- Click on a cell to place your mark
- Or manually add moves in the format: \`1. X: A1\`
- First player to get 3 in a row (horizontal, vertical, or diagonal) wins!
`;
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

export function parseGameStateFromMarkdown(markdown: string): TicTacToeGameState {
  const moves = parseMovesFromMarkdown(markdown);
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(null));
  
  moves.forEach(move => {
    if (board[move.row][move.col] === null) {
      board[move.row][move.col] = move.player;
    }
  });

  const lastPlayer = moves.length > 0 ? moves[moves.length - 1].player : null;
  const currentPlayer = lastPlayer === 'X' ? 'O' : 'X';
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

