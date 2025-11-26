import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './wordle-md';
import WordleGame from './wordle-func';
import type { GameConfig, GameState } from '../types';
import type { WordleGameState } from './wordle-types';

function buildWordleMarkdown(gameState: GameState): string {
  const wordleState = gameState as WordleGameState;
  return buildMarkdown(
    wordleState.guesses,
    wordleState.targetWord,
    wordleState.won,
    wordleState.gameOver,
    wordleState.seed
  );
}

export const wordleConfig: GameConfig = {
  name: 'wordle',
  displayName: 'Wordle',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildWordleMarkdown,
  GameComponent: WordleGame,
};

