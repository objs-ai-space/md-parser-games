import {
  BOARD_SIZE,
  BOX_SIZE,
  formatPosition,
  parsePosition,
  type Board,
  type Cell,
  type SudokuMove,
  type SudokuGameState,
} from './sudoku-types';

export const INITIAL_MARKDOWN = `# Sudoku Game

## Game Status

**Status:** ⏳ In Progress

**Total Moves:** 0

## Game State

- Seed: (will be generated on start)
- Valid: Yes

## Board

|   | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
|---|---|---|---|---|---|---|---|---|---|
| 1 |   |   |   |   |   |   |   |   |   |
| 2 |   |   |   |   |   |   |   |   |   |
| 3 |   |   |   |   |   |   |   |   |   |
| 4 |   |   |   |   |   |   |   |   |   |
| 5 |   |   |   |   |   |   |   |   |   |
| 6 |   |   |   |   |   |   |   |   |   |
| 7 |   |   |   |   |   |   |   |   |   |
| 8 |   |   |   |   |   |   |   |   |   |
| 9 |   |   |   |   |   |   |   |   |   |

## Moves

No moves yet.

---

### How to Play

- Click on a cell to place a number (1-9)
- Or manually add moves: \`1. Place 5 at R3C7\`
- Numbers must be unique in row, column, and 3x3 box
- Complete the puzzle to win!
`;

// Simple seeded random number generator
function seededRandom(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  let value = (hash >>> 0) / (0xFFFFFFFF);
  
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function generatePuzzle(seed: string, difficulty: number = 0.5): Board {
  const board: Board = Array(BOARD_SIZE).fill(null).map(() => 
    Array(BOARD_SIZE).fill(null).map(() => ({
      value: null,
      isGiven: false,
      isValid: true,
    }))
  );
  
  const random = seededRandom(seed);
  
  // Fill a valid sudoku solution
  solveSudoku(board, random);
  
  // Remove cells based on difficulty
  const cellsToRemove = Math.floor(BOARD_SIZE * BOARD_SIZE * difficulty);
  const positions: Array<{ row: number; col: number }> = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      positions.push({ row, col });
    }
  }
  
  // Shuffle positions
  for (let i = positions.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [positions[i], positions[j]] = [positions[j], positions[i]];
  }
  
  // Mark remaining cells as given
  for (let i = 0; i < positions.length - cellsToRemove; i++) {
    const { row, col } = positions[i];
    board[row][col].isGiven = true;
  }
  
  // Clear removed cells
  for (let i = positions.length - cellsToRemove; i < positions.length; i++) {
    const { row, col } = positions[i];
    board[row][col].value = null;
  }
  
  return board;
}

function solveSudoku(board: Board, random: () => number): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].value === null) {
        const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        // Shuffle numbers
        for (let i = numbers.length - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
        }
        
        for (const num of numbers) {
          if (isValidPlacement(board, row, col, num)) {
            board[row][col].value = num;
            if (solveSudoku(board, random)) {
              return true;
            }
            board[row][col].value = null;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function isValidPlacement(board: Board, row: number, col: number, num: number): boolean {
  // Check row
  for (let c = 0; c < BOARD_SIZE; c++) {
    if (board[row][c].value === num) return false;
  }
  
  // Check column
  for (let r = 0; r < BOARD_SIZE; r++) {
    if (board[r][col].value === num) return false;
  }
  
  // Check box
  const boxRow = Math.floor(row / BOX_SIZE) * BOX_SIZE;
  const boxCol = Math.floor(col / BOX_SIZE) * BOX_SIZE;
  for (let r = boxRow; r < boxRow + BOX_SIZE; r++) {
    for (let c = boxCol; c < boxCol + BOX_SIZE; c++) {
      if (board[r][c].value === num) return false;
    }
  }
  
  return true;
}

export function parseMovesFromMarkdown(markdown: string): SudokuMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: SudokuMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. Place 5 at R3C7" or "1. Place 5 at R3C7 @ timestamp"
    const moveMatch = line.match(/^(\d+)\.\s*Place\s+(\d)\s+at\s+(R\d+C\d+)(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const value = parseInt(moveMatch[2]);
      const pos = parsePosition(moveMatch[3]);
      const timestamp = moveMatch[4]?.trim();

      if (pos && value >= 1 && value <= 9) {
        moves.push({
          number: parseInt(moveMatch[1]),
          row: pos.row,
          col: pos.col,
          value,
          timestamp,
        });
      }
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateBoardTable(board: Board): string {
  const header = '|   | ' + Array.from({ length: BOARD_SIZE }, (_, i) => i + 1).join(' | ') + ' |';
  const separator = '|---|' + Array.from({ length: BOARD_SIZE }, () => '---').join('|') + '|';
  
  const rows = board.map((row, rowIndex) => {
    const cells = row.map(cell => {
      if (cell.value === null) return '   ';
      return ` ${cell.value} `;
    }).join('|');
    return `| ${rowIndex + 1} |${cells}|`;
  });

  return [header, separator, ...rows].join('\n');
}

export function generateGameStatus(
  isValid: boolean,
  gameOver: boolean,
  moveCount: number
): string {
  let status = '**Status:** ';
  if (gameOver) {
    status += '🎉 Puzzle Complete!';
  } else if (!isValid) {
    status += '❌ Invalid placement';
  } else {
    status += '⏳ In Progress';
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateMoveHistory(moves: SudokuMove[]): string {
  if (moves.length === 0) return 'No moves yet.';
  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    return `${move.number}. Place ${move.value} at ${formatPosition(move.row, move.col)}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  board: Board,
  moves: SudokuMove[],
  isValid: boolean,
  gameOver: boolean,
  seed?: string
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(isValid, gameOver, moveCount);
  const boardTable = generateBoardTable(board);
  const moveHistory = generateMoveHistory(moves);
  const seedSection = seed ? `## Game State

- Seed: ${seed}
- Valid: ${isValid ? 'Yes' : 'No'}
` : '';

  return `# Sudoku Game

## Game Status

${status}
${seedSection}
## Board

${boardTable}

## Moves

${moveHistory}

---

### How to Play

- Click on a cell to place a number (1-9)
- Or manually add moves: \`1. Place 5 at R3C7\`
- Numbers must be unique in row, column, and 3x3 box
- Complete the puzzle to win!
`;
}

function validateBoard(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const cell = board[row][col];
      if (cell.value !== null) {
        if (!isValidPlacement(board, row, col, cell.value)) {
          return false;
        }
      }
    }
  }
  return true;
}

function isComplete(board: Board): boolean {
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      if (board[row][col].value === null) {
        return false;
      }
    }
  }
  return true;
}

export function parseGameStateFromMarkdown(markdown: string): SudokuGameState {
  const moves = parseMovesFromMarkdown(markdown);
  
  // Extract seed
  let seed: string | undefined;
  const seedMatch = markdown.match(/Seed:\s*([^\n]+)/);
  if (seed) {
    seed = seedMatch![1].trim();
  }
  
  // Create board
  let board: Board;
  if (seed) {
    board = generatePuzzle(seed);
  } else {
    board = Array(BOARD_SIZE).fill(null).map(() => 
      Array(BOARD_SIZE).fill(null).map(() => ({
        value: null,
        isGiven: false,
        isValid: true,
      }))
    );
  }
  
  // Apply moves
  moves.forEach(move => {
    if (!board[move.row][move.col].isGiven) {
      board[move.row][move.col].value = move.value;
    }
  });
  
  // Validate board
  const isValid = validateBoard(board);
  const gameOver = isValid && isComplete(board);
  
  // Update cell validity
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const cell = board[row][col];
      if (cell.value !== null) {
        cell.isValid = isValidPlacement(board, row, col, cell.value);
      }
    }
  }

  return {
    board,
    moves,
    gameOver,
    moveCount: moves.length,
    seed,
    isValid,
  };
}

