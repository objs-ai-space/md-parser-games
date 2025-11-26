import {
  PITS_PER_PLAYER,
  TOTAL_PITS,
  STORES,
  INITIAL_SEEDS_PER_PIT,
  createInitialPits,
  type Pit,
  type Player,
  type MancalaMove,
  type MancalaGameState,
} from './mancala-types';

export const INITIAL_MARKDOWN = `# Mancala Game

## Game Status

**Status:** ⏳ In Progress - Current Player: **player1**

**Total Moves:** 0

## Board State

### Player 1 Store: 0
| 6 | 5 | 4 | 3 | 2 | 1 |
|---|---|---|---|---|---|
| ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} |

### Player 2 Store: 0
| 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} | ${INITIAL_SEEDS_PER_PIT} |

## Moves

No moves yet.

---

### How to Play

- Click on a pit to move seeds
- Or manually add moves: \`1. Player 1: Pit 3\`
- Seeds are distributed counter-clockwise
- Capturing occurs when landing in an empty pit on your side
- Game ends when one player has no seeds left
- Player with most seeds in store wins!
`;

export function parseMovesFromMarkdown(markdown: string): MancalaMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: MancalaMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. Player 1: Pit 3" or "2. Player 2: Pit 5"
    const moveMatch = line.match(/^(\d+)\.\s*Player\s*([12]):\s*Pit\s*(\d+)(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const player = moveMatch[2] === '1' ? 'player1' : 'player2';
      const pit = parseInt(moveMatch[3]) - 1; // Convert to 0-based
      const timestamp = moveMatch[4]?.trim();

      if (pit >= 0 && pit < PITS_PER_PLAYER) {
        moves.push({
          number: parseInt(moveMatch[1]),
          player,
          pit,
          timestamp,
        });
      }
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateBoardDisplay(pits: Pit[], stores: [number, number]): string {
  const p1Pits = pits.slice(0, PITS_PER_PLAYER);
  const p2Pits = pits.slice(PITS_PER_PLAYER).reverse();
  
  return `### Player 1 Store: ${stores[0]}
| 6 | 5 | 4 | 3 | 2 | 1 |
|---|---|---|---|---|---|
| ${p1Pits[5]} | ${p1Pits[4]} | ${p1Pits[3]} | ${p1Pits[2]} | ${p1Pits[1]} | ${p1Pits[0]} |

### Player 2 Store: ${stores[1]}
| 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|
| ${p2Pits[0]} | ${p2Pits[1]} | ${p2Pits[2]} | ${p2Pits[3]} | ${p2Pits[4]} | ${p2Pits[5]} |`;
}

export function generateGameStatus(
  currentPlayer: Player,
  winner: Player | null,
  gameOver: boolean,
  moveCount: number
): string {
  let status = '**Status:** ';
  if (winner) {
    status += `🎉 ${winner === 'player1' ? 'Player 1' : 'Player 2'} wins!`;
  } else if (gameOver) {
    status += '🤝 Draw';
  } else {
    status += `⏳ In Progress - Current Player: **${currentPlayer}**`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateMoveHistory(moves: MancalaMove[]): string {
  if (moves.length === 0) return 'No moves yet.';
  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    return `${move.number}. Player ${move.player === 'player1' ? '1' : '2'}: Pit ${move.pit + 1}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  pits: Pit[],
  stores: [number, number],
  moves: MancalaMove[],
  currentPlayer: Player,
  winner: Player | null,
  gameOver: boolean
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(currentPlayer, winner, gameOver, moveCount);
  const boardDisplay = generateBoardDisplay(pits, stores);
  const moveHistory = generateMoveHistory(moves);

  return `# Mancala Game

## Game Status

${status}

## Board State

${boardDisplay}

## Moves

${moveHistory}

---

### How to Play

- Click on a pit to move seeds
- Or manually add moves: \`1. Player 1: Pit 3\`
- Seeds are distributed counter-clockwise
- Capturing occurs when landing in an empty pit on your side
- Game ends when one player has no seeds left
- Player with most seeds in store wins!
`;
}

function applyMove(pits: Pit[], stores: [number, number], move: MancalaMove): { pits: Pit[]; stores: [number, number]; nextPlayer: Player; extraTurn: boolean } {
  const newPits = [...pits];
  const newStores: [number, number] = [...stores] as [number, number];
  
  // Calculate pit index (0-11)
  const pitIndex = move.player === 'player1' 
    ? move.pit 
    : PITS_PER_PLAYER + (PITS_PER_PLAYER - 1 - move.pit);
  
  let seeds = newPits[pitIndex];
  if (seeds === 0) {
    return { pits: newPits, stores: newStores, nextPlayer: move.player === 'player1' ? 'player2' : 'player1', extraTurn: false };
  }
  
  newPits[pitIndex] = 0;
  let currentIndex = pitIndex;
  let extraTurn = false;
  
  // Distribute seeds
  while (seeds > 0) {
    currentIndex = (currentIndex + 1) % (TOTAL_PITS + 1);
    
    // Skip opponent's store
    if (move.player === 'player1' && currentIndex === TOTAL_PITS) {
      currentIndex = 0;
    }
    if (move.player === 'player2' && currentIndex === PITS_PER_PLAYER) {
      currentIndex = PITS_PER_PLAYER + 1;
    }
    
    if (currentIndex < TOTAL_PITS) {
      newPits[currentIndex]++;
      seeds--;
      
      // Check for capture
      if (seeds === 0 && newPits[currentIndex] === 1) {
        const isPlayer1Pit = currentIndex < PITS_PER_PLAYER;
        const isPlayer2Pit = currentIndex >= PITS_PER_PLAYER;
        
        if ((move.player === 'player1' && isPlayer1Pit) || (move.player === 'player2' && isPlayer2Pit)) {
          const oppositeIndex = TOTAL_PITS - 1 - currentIndex;
          const capturedSeeds = newPits[oppositeIndex];
          if (capturedSeeds > 0) {
            newPits[currentIndex] = 0;
            newPits[oppositeIndex] = 0;
            if (move.player === 'player1') {
              newStores[0] += capturedSeeds + 1;
            } else {
              newStores[1] += capturedSeeds + 1;
            }
          }
        }
      }
    } else {
      // Landed in store
      if (move.player === 'player1' && currentIndex === TOTAL_PITS) {
        newStores[0]++;
        seeds--;
        if (seeds === 0) {
          extraTurn = true;
        }
      } else if (move.player === 'player2' && currentIndex === PITS_PER_PLAYER) {
        newStores[1]++;
        seeds--;
        if (seeds === 0) {
          extraTurn = true;
        }
      }
    }
  }
  
  const nextPlayer = extraTurn ? move.player : (move.player === 'player1' ? 'player2' : 'player1');
  
  return { pits: newPits, stores: newStores, nextPlayer, extraTurn };
}

function checkGameOver(pits: Pit[]): boolean {
  const player1Pits = pits.slice(0, PITS_PER_PLAYER);
  const player2Pits = pits.slice(PITS_PER_PLAYER);
  return player1Pits.every(p => p === 0) || player2Pits.every(p => p === 0);
}

function determineWinner(pits: Pit[], stores: [number, number]): Player | null {
  const player1Total = stores[0] + pits.slice(0, PITS_PER_PLAYER).reduce((a, b) => a + b, 0);
  const player2Total = stores[1] + pits.slice(PITS_PER_PLAYER).reduce((a, b) => a + b, 0);
  
  if (player1Total > player2Total) return 'player1';
  if (player2Total > player1Total) return 'player2';
  return null;
}

export function parseGameStateFromMarkdown(markdown: string): MancalaGameState {
  const moves = parseMovesFromMarkdown(markdown);
  let pits = createInitialPits();
  let stores: [number, number] = [0, 0];
  let currentPlayer: Player = 'player1';
  
  // Apply moves
  moves.forEach(move => {
    const result = applyMove(pits, stores, move);
    pits = result.pits;
    stores = result.stores;
    currentPlayer = result.nextPlayer;
  });
  
  const gameOver = checkGameOver(pits);
  const winner = gameOver ? determineWinner(pits, stores) : null;

  return {
    pits,
    stores,
    moves,
    currentPlayer: moves.length === 0 ? 'player1' : currentPlayer,
    winner,
    gameOver,
    moveCount: moves.length,
  };
}

