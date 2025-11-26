import {
  WORD_LENGTH,
  MAX_ATTEMPTS,
  WORD_LIST,
  type Feedback,
  type WordleMove,
  type WordleGameState,
} from './wordle-types';

export const INITIAL_MARKDOWN = `# Wordle Game

## Game Status

**Status:** ⏳ In Progress

**Total Moves:** 0

## Game State

- Seed: (will be generated on start)
- Target Word: (hidden)

## Guesses

No guesses yet.

---

### How to Play

- Guess a 5-letter word
- Format: \`1. Guess: CRANE (🟨🟩⬜⬜⬜)\`
- 🟩 = Correct letter, correct position
- 🟨 = Correct letter, wrong position
- ⬜ = Letter not in word
- You have 6 attempts to guess the word!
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

function selectTargetWord(seed: string): string {
  const random = seededRandom(seed);
  const index = Math.floor(random() * WORD_LIST.length);
  return WORD_LIST[index];
}

export function generateFeedback(guess: string, target: string): Feedback {
  const feedback: Feedback = ['gray', 'gray', 'gray', 'gray', 'gray'];
  const targetChars = target.split('');
  const guessChars = guess.split('');
  const used = Array(WORD_LENGTH).fill(false);
  
  // First pass: mark greens (correct position)
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (guessChars[i] === targetChars[i]) {
      feedback[i] = 'green';
      used[i] = true;
    }
  }
  
  // Second pass: mark yellows (correct letter, wrong position)
  for (let i = 0; i < WORD_LENGTH; i++) {
    if (feedback[i] !== 'green') {
      for (let j = 0; j < WORD_LENGTH; j++) {
        if (!used[j] && guessChars[i] === targetChars[j]) {
          feedback[i] = 'yellow';
          used[j] = true;
          break;
        }
      }
    }
  }
  
  return feedback;
}

function feedbackToEmoji(feedback: Feedback): string {
  return feedback.map(color => {
    if (color === 'green') return '🟩';
    if (color === 'yellow') return '🟨';
    return '⬜';
  }).join('');
}

export function parseMovesFromMarkdown(markdown: string): WordleMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: WordleMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. Guess: CRANE (🟨🟩⬜⬜⬜)" or "1. Guess: CRANE"
    const moveMatch = line.match(/^(\d+)\.\s*Guess:\s*([A-Z]{5})(?:\s*\(([🟩🟨⬜]+)\))?(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const guess = moveMatch[2].toUpperCase();
      const emojiStr = moveMatch[3];
      const timestamp = moveMatch[4]?.trim();
      
      let feedback: Feedback = ['gray', 'gray', 'gray', 'gray', 'gray'];
      if (emojiStr) {
        feedback = emojiStr.split('').map(char => {
          if (char === '🟩') return 'green';
          if (char === '🟨') return 'yellow';
          return 'gray';
        }) as Feedback;
      }

      moves.push({
        number: parseInt(moveMatch[1]),
        guess,
        feedback,
        timestamp,
      });
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateGameStatus(
  won: boolean,
  gameOver: boolean,
  moveCount: number,
  maxAttempts: number
): string {
  let status = '**Status:** ';
  if (won) {
    status += '🎉 You won!';
  } else if (gameOver) {
    status += '😞 Game Over';
  } else {
    status += `⏳ In Progress (${maxAttempts - moveCount} attempts remaining)`;
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateGuessHistory(guesses: WordleMove[]): string {
  if (guesses.length === 0) return 'No guesses yet.';
  return guesses.map(guess => {
    const timestamp = guess.timestamp ? ` @ ${guess.timestamp}` : '';
    const emoji = feedbackToEmoji(guess.feedback);
    return `${guess.number}. Guess: ${guess.guess} (${emoji})${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  guesses: WordleMove[],
  targetWord: string,
  won: boolean,
  gameOver: boolean,
  seed?: string
): string {
  const moveCount = guesses.length;
  const status = generateGameStatus(won, gameOver, moveCount, MAX_ATTEMPTS);
  const guessHistory = generateGuessHistory(guesses);
  const seedSection = seed ? `## Game State

- Seed: ${seed}
- Target Word: ${won || gameOver ? targetWord : '(hidden)'}
` : '';

  return `# Wordle Game

## Game Status

${status}
${seedSection}
## Guesses

${guessHistory}

---

### How to Play

- Guess a 5-letter word
- Format: \`1. Guess: CRANE (🟨🟩⬜⬜⬜)\`
- 🟩 = Correct letter, correct position
- 🟨 = Correct letter, wrong position
- ⬜ = Letter not in word
- You have 6 attempts to guess the word!
`;
}

export function parseGameStateFromMarkdown(markdown: string): WordleGameState {
  const guesses = parseMovesFromMarkdown(markdown);
  
  // Extract seed
  let seed: string | undefined;
  const seedMatch = markdown.match(/Seed:\s*([^\n]+)/);
  if (seedMatch) {
    seed = seedMatch[1].trim();
  }
  
  // Select target word
  let targetWord: string;
  if (seed) {
    targetWord = selectTargetWord(seed);
  } else {
    targetWord = WORD_LIST[0]; // Default
  }
  
  // Generate feedback for guesses without it
  const updatedGuesses = guesses.map(guess => {
    if (guess.feedback.every(f => f === 'gray')) {
      return {
        ...guess,
        feedback: generateFeedback(guess.guess, targetWord),
      };
    }
    return guess;
  });
  
  const won = updatedGuesses.some(g => g.guess === targetWord);
  const gameOver = won || updatedGuesses.length >= MAX_ATTEMPTS;

  return {
    guesses: updatedGuesses,
    targetWord,
    gameOver,
    won,
    moveCount: updatedGuesses.length,
    maxAttempts: MAX_ATTEMPTS,
    seed,
  };
}

