import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './checkers-md';
import CheckersGame from './checkers-func';
import type { GameConfig, GameState } from '../types';
import type { CheckersGameState } from './checkers-types';

function buildCheckersMarkdown(gameState: GameState): string {
  const checkersState = gameState as CheckersGameState;
  return buildMarkdown(
    checkersState.board,
    checkersState.moves,
    checkersState.currentPlayer,
    checkersState.winner,
    checkersState.gameOver
  );
}

export const checkersConfig: GameConfig = {
  name: 'checkers',
  displayName: 'Checkers',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildCheckersMarkdown,
  GameComponent: CheckersGame,
};

