import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './mastermind-md';
import MastermindGame from './mastermind-func';
import type { GameConfig, GameState } from '../types';
import type { MastermindGameState } from './mastermind-types';

function buildMastermindMarkdown(gameState: GameState): string {
  const mastermindState = gameState as MastermindGameState;
  return buildMarkdown(
    mastermindState.moves,
    mastermindState.secretCode,
    mastermindState.won,
    mastermindState.gameOver,
    mastermindState.seed
  );
}

export const mastermindConfig: GameConfig = {
  name: 'mastermind',
  displayName: 'Mastermind',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildMastermindMarkdown,
  GameComponent: MastermindGame,
};

