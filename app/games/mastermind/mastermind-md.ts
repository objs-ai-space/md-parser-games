import {
  CODE_LENGTH,
  MAX_ATTEMPTS,
  COLORS,
  type Code,
  type Guess,
  type MastermindMove,
  type MastermindGameState,
} from './mastermind-types';

export const INITIAL_MARKDOWN = `# Mastermind Game

## Game Status

**Status:** ⏳ In Progress

**Total Moves:** 0

## Game State

- Seed: (will be generated on start)
- Secret Code: (hidden)

## Guesses

No guesses yet.

---

### How to Play

- Guess a 4-color code using R, G, B, Y, O, P
- Format: \`1. Guess: RGBY (2 correct, 1 position)\`
- Correct colors = right color, any position
- Correct position = right color, right position
- You have 10 attempts to crack the code!
`;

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

function generateSecretCode(seed: string): Code {
  const random = seededRandom(seed);
  const code: Code = [];
  for (let i = 0; i < CODE_LENGTH; i++) {
    const index = Math.floor(random() * COLORS.length);
    code.push(COLORS[index]);
  }
  return code;
}

export function calculateFeedback(guess: Guess, secret: Code): { correctColors: number; correctPosition: number } {
  const secretCounts: Record<Color, number> = { R: 0, G: 0, B: 0, Y: 0, O: 0, P: 0 };
  const guessCounts: Record<Color, number> = { R: 0, G: 0, B: 0, Y: 0, O: 0, P: 0 };
  
  let correctPosition = 0;
  
  // Count correct positions
  for (let i = 0; i < CODE_LENGTH; i++) {
    if (guess[i] === secret[i]) {
      correctPosition++;
    } else {
      secretCounts[secret[i]]++;
      guessCounts[guess[i]]++;
    }
  }
  
  // Count correct colors (any position)
  let correctColors = 0;
  for (const color of COLORS) {
    correctColors += Math.min(secretCounts[color], guessCounts[color]);
  }
  
  return { correctColors, correctPosition };
}

export function parseMovesFromMarkdown(markdown: string): MastermindMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: MastermindMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const moveMatch = line.match(/^(\d+)\.\s*Guess:\s*([RGBYOP]{4})\s*\((\d+)\s*correct,\s*(\d+)\s*position\)(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const guess = moveMatch[2].split('') as Guess;
      const correctColors = parseInt(moveMatch[3]);
      const correctPosition = parseInt(moveMatch[4]);
      const timestamp = moveMatch[5]?.trim();

      moves.push({
        number: parseInt(moveMatch[1]),
        guess,
        correctColors,
        correctPosition,
        timestamp,
      });
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateGameStatus(
  won: boolean,
  gameOver: boolean,
  moveCount: number
): string {
  let status = '**Status:** ';
  if (won) {
    status += '🎉 You cracked the code!';
  } else if (gameOver) {
    status += '😞 Game Over';
  } else {
    status += `⏳ In Progress (${MAX_ATTEMPTS - moveCount} attempts remaining)`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateGuessHistory(moves: MastermindMove[]): string {
  if (moves.length === 0) return 'No guesses yet.';
  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    return `${move.number}. Guess: ${move.guess.join('')} (${move.correctColors} correct, ${move.correctPosition} position)${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  moves: MastermindMove[],
  secretCode: Code,
  won: boolean,
  gameOver: boolean,
  seed?: string
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(won, gameOver, moveCount);
  const guessHistory = generateGuessHistory(moves);
  const seedSection = seed ? `## Game State

- Seed: ${seed}
- Secret Code: ${won || gameOver ? secretCode.join('') : '(hidden)'}
` : '';

  return `# Mastermind Game

## Game Status

${status}
${seedSection}
## Guesses

${guessHistory}

---

### How to Play

- Guess a 4-color code using R, G, B, Y, O, P
- Format: \`1. Guess: RGBY (2 correct, 1 position)\`
- Correct colors = right color, any position
- Correct position = right color, right position
- You have 10 attempts to crack the code!
`;
}

export function parseGameStateFromMarkdown(markdown: string): MastermindGameState {
  const moves = parseMovesFromMarkdown(markdown);
  
  let seed: string | undefined;
  const seedMatch = markdown.match(/Seed:\s*([^\n]+)/);
  if (seedMatch) {
    seed = seedMatch[1].trim();
  }
  
  let secretCode: Code;
  if (seed) {
    secretCode = generateSecretCode(seed);
  } else {
    secretCode = ['R', 'G', 'B', 'Y']; // Default
  }
  
  // Calculate feedback for moves without it
  const updatedMoves = moves.map(move => {
    if (move.correctColors === 0 && move.correctPosition === 0) {
      const feedback = calculateFeedback(move.guess, secretCode);
      return {
        ...move,
        correctColors: feedback.correctColors,
        correctPosition: feedback.correctPosition,
      };
    }
    return move;
  });
  
  const won = updatedMoves.some(m => 
    m.guess.every((c, i) => c === secretCode[i])
  );
  const gameOver = won || updatedMoves.length >= MAX_ATTEMPTS;

  return {
    moves: updatedMoves,
    secretCode,
    gameOver,
    won,
    moveCount: updatedMoves.length,
    maxAttempts: MAX_ATTEMPTS,
    seed,
  };
}

