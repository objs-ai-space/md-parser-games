import {
  BOARD_SIZE,
  SHIP_SIZES,
  formatCoordinate,
  parseCoordinate,
  type Board,
  type Ship,
  type ShipType,
  type BattleshipMove,
  type BattleshipGameState,
} from './battleship-types';

export const INITIAL_MARKDOWN = `# Battleship Game

## Game Status

**Status:** ⏳ Placement Phase

**Total Moves:** 0

## Game State

- Seed: (will be generated on start)
- Phase: placement

## Boards

### Player 1 Board
|   | A | B | C | D | E | F | G | H | I | J |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 |   |   |   |   |   |   |   |   |   |   |
| 9 |   |   |   |   |   |   |   |   |   |   |
| 8 |   |   |   |   |   |   |   |   |   |   |
| 7 |   |   |   |   |   |   |   |   |   |   |
| 6 |   |   |   |   |   |   |   |   |   |   |
| 5 |   |   |   |   |   |   |   |   |   |   |
| 4 |   |   |   |   |   |   |   |   |   |   |
| 3 |   |   |   |   |   |   |   |   |   |   |
| 2 |   |   |   |   |   |   |   |   |   |   |
| 1 |   |   |   |   |   |   |   |   |   |   |

### Player 2 Board
|   | A | B | C | D | E | F | G | H | I | J |
|---|---|---|---|---|---|---|---|---|---|---|
| 10 |   |   |   |   |   |   |   |   |   |   |
| 9 |   |   |   |   |   |   |   |   |   |   |
| 8 |   |   |   |   |   |   |   |   |   |   |
| 7 |   |   |   |   |   |   |   |   |   |   |
| 6 |   |   |   |   |   |   |   |   |   |   |
| 5 |   |   |   |   |   |   |   |   |   |   |
| 4 |   |   |   |   |   |   |   |   |   |   |
| 3 |   |   |   |   |   |   |   |   |   |   |
| 2 |   |   |   |   |   |   |   |   |   |   |
| 1 |   |   |   |   |   |   |   |   |   |   |

## Moves

No moves yet.

---

### How to Play

- Ships are placed automatically using seed-based randomization
- Click on opponent's board to guess coordinates
- Format: \`1. Player 1: A5 (Hit)\` or \`2. Player 2: B3 (Miss)\`
- First to sink all opponent ships wins!
`;

// Deterministic ship placement using seed
function seededShuffle<T>(array: T[], seed: string): T[] {
  const shuffled = [...array];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  
  let random = (hash >>> 0) / (0xFFFFFFFF);
  
  for (let i = shuffled.length - 1; i > 0; i--) {
    random = (random * 9301 + 49297) % 233280;
    const j = Math.floor((random / 233280) * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  
  return shuffled;
}

function placeShipsRandomly(seed: string): Ship[] {
  const ships: Ship[] = [];
  const board: boolean[][] = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill(false));
  const shipTypes: ShipType[] = ['carrier', 'battleship', 'cruiser', 'submarine', 'destroyer'];
  
  // Generate random positions using seed
  const positions: Array<{ row: number; col: number; horizontal: boolean }> = [];
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      positions.push({ row, col, horizontal: true });
      positions.push({ row, col, horizontal: false });
    }
  }
  
  const shuffledPositions = seededShuffle(positions, seed);
  let positionIndex = 0;
  
  for (const shipType of shipTypes) {
    const size = SHIP_SIZES[shipType];
    let placed = false;
    
    while (!placed && positionIndex < shuffledPositions.length) {
      const pos = shuffledPositions[positionIndex++];
      const positions: Array<{ row: number; col: number }> = [];
      let valid = true;
      
      for (let i = 0; i < size; i++) {
        const row = pos.horizontal ? pos.row : pos.row + i;
        const col = pos.horizontal ? pos.col + i : pos.col;
        
        if (row >= BOARD_SIZE || col >= BOARD_SIZE || board[row][col]) {
          valid = false;
          break;
        }
        
        // Check adjacent cells
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = row + dr;
            const nc = col + dc;
            if (nr >= 0 && nr < BOARD_SIZE && nc >= 0 && nc < BOARD_SIZE && board[nr][nc]) {
              valid = false;
              break;
            }
          }
          if (!valid) break;
        }
        if (!valid) break;
        
        positions.push({ row, col });
      }
      
      if (valid) {
        positions.forEach(({ row, col }) => {
          board[row][col] = true;
        });
        ships.push({ type: shipType, positions, sunk: false });
        placed = true;
      }
    }
  }
  
  return ships;
}

export function parseMovesFromMarkdown(markdown: string): BattleshipMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: BattleshipMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. Player 1: A5 (Hit)" or "2. Player 2: B3 (Miss)"
    const moveMatch = line.match(/^(\d+)\.\s*Player\s*([12]):\s*([A-J]\d+)\s*\((Hit|Miss)\)(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const player = moveMatch[2] === '1' ? 'player1' : 'player2';
      const coord = parseCoordinate(moveMatch[3]);
      const result = moveMatch[4].toLowerCase() as 'hit' | 'miss';
      const timestamp = moveMatch[5]?.trim();

      if (coord) {
        moves.push({
          number: parseInt(moveMatch[1]),
          player,
          row: coord.row,
          col: coord.col,
          result,
          timestamp,
        });
      }
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateBoardTable(board: Board, showShips: boolean): string {
  const header = '|   | ' + Array.from({ length: BOARD_SIZE }, (_, i) => 
    String.fromCharCode(65 + i)
  ).join(' | ') + ' |';
  const separator = '|---|' + Array.from({ length: BOARD_SIZE }, () => '---').join('|') + '|';
  
  const rows = board.map((row, rowIndex) => {
    const cells = row.map(cell => {
      if (cell === 'hit') return ' 💥 ';
      if (cell === 'miss') return ' ⭕ ';
      if (cell === 'ship' && showShips) return ' 🚢 ';
      return '   ';
    }).join('|');
    const rowNumber = BOARD_SIZE - rowIndex; // 10-1 (top to bottom)
    return `| ${rowNumber} |${cells}|`;
  });

  return [header, separator, ...rows].join('\n');
}

export function generateGameStatus(
  phase: string,
  currentPlayer: string,
  winner: string | null,
  gameOver: boolean,
  moveCount: number
): string {
  let status = '**Status:** ';
  if (winner) {
    status += `🎉 ${winner === 'player1' ? 'Player 1' : 'Player 2'} wins!`;
  } else if (gameOver) {
    status += '⏳ Game Over';
  } else if (phase === 'placement') {
    status += '⏳ Placement Phase';
  } else {
    status += `⏳ ${currentPlayer === 'player1' ? 'Player 1' : 'Player 2'}'s turn`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateMoveHistory(moves: BattleshipMove[]): string {
  if (moves.length === 0) return 'No moves yet.';
  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    const coord = formatCoordinate(move.row, move.col);
    const result = move.result === 'hit' ? 'Hit' : 'Miss';
    return `${move.number}. Player ${move.player === 'player1' ? '1' : '2'}: ${coord} (${result})${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  player1Board: Board,
  player2Board: Board,
  moves: BattleshipMove[],
  phase: string,
  currentPlayer: string,
  winner: string | null,
  gameOver: boolean,
  seed?: string
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(phase, currentPlayer, winner, gameOver, moveCount);
  const player1Table = generateBoardTable(player1Board, true);
  const player2Table = generateBoardTable(player2Board, phase === 'playing');
  const moveHistory = generateMoveHistory(moves);
  const seedSection = seed ? `## Game State

- Seed: ${seed}
- Phase: ${phase}
` : '';

  return `# Battleship Game

## Game Status

${status}
${seedSection}
## Boards

### Player 1 Board
${player1Table}

### Player 2 Board
${player2Table}

## Moves

${moveHistory}

---

### How to Play

- Ships are placed automatically using seed-based randomization
- Click on opponent's board to guess coordinates
- Format: \`1. Player 1: A5 (Hit)\` or \`2. Player 2: B3 (Miss)\`
- First to sink all opponent ships wins!
`;
}

function checkShipSunk(ship: Ship, board: Board): boolean {
  return ship.positions.every(({ row, col }) => board[row][col] === 'hit');
}

function checkAllShipsSunk(ships: Ship[], board: Board): boolean {
  return ships.every(ship => checkShipSunk(ship, board));
}

export function parseGameStateFromMarkdown(markdown: string): BattleshipGameState {
  const moves = parseMovesFromMarkdown(markdown);
  
  // Extract seed
  let seed: string | undefined;
  const seedMatch = markdown.match(/Seed:\s*([^\n]+)/);
  if (seedMatch) {
    seed = seedMatch[1].trim();
  }
  
  // Create boards
  const player1Board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill('empty'));
  const player2Board: Board = Array(BOARD_SIZE).fill(null).map(() => Array(BOARD_SIZE).fill('empty'));
  
  // Place ships if seed exists
  let player1Ships: Ship[] = [];
  let player2Ships: Ship[] = [];
  
  if (seed) {
    player1Ships = placeShipsRandomly(`${seed}-p1`);
    player2Ships = placeShipsRandomly(`${seed}-p2`);
    
    player1Ships.forEach(ship => {
      ship.positions.forEach(({ row, col }) => {
        player1Board[row][col] = 'ship';
      });
    });
    
    player2Ships.forEach(ship => {
      ship.positions.forEach(({ row, col }) => {
        player2Board[row][col] = 'ship';
      });
    });
  }
  
  // Apply moves
  moves.forEach(move => {
    const targetBoard = move.player === 'player1' ? player2Board : player1Board;
    const targetShips = move.player === 'player1' ? player2Ships : player1Ships;
    
    if (targetBoard[move.row][move.col] === 'ship') {
      targetBoard[move.row][move.col] = 'hit';
      
      // Check if ship was sunk
      const ship = targetShips.find(s => 
        s.positions.some(p => p.row === move.row && p.col === move.col)
      );
      if (ship && checkShipSunk(ship, targetBoard)) {
        ship.sunk = true;
        move.shipSunk = ship.type;
      }
    } else {
      targetBoard[move.row][move.col] = 'miss';
    }
  });
  
  const lastPlayer = moves.length > 0 ? moves[moves.length - 1].player : null;
  const currentPlayer = lastPlayer === 'player1' ? 'player2' : 'player1';
  
  const player1Won = checkAllShipsSunk(player2Ships, player2Board);
  const player2Won = checkAllShipsSunk(player1Ships, player1Board);
  const gameOver = player1Won || player2Won;
  const winner = player1Won ? 'player1' : player2Won ? 'player2' : null;
  const phase = seed ? 'playing' : 'placement';

  return {
    player1Board,
    player2Board,
    player1Ships,
    player2Ships,
    moves,
    currentPlayer: moves.length === 0 ? 'player1' : currentPlayer,
    winner,
    gameOver,
    moveCount: moves.length,
    phase,
    seed,
  };
}

