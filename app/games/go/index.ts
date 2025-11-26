import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './go-md';
import GoGame from './go-func';
import type { GameConfig, GameState } from '../types';
import type { GoGameState } from './go-types';

function buildGoMarkdown(gameState: GameState): string {
  const goState = gameState as GoGameState;
  return buildMarkdown(
    goState.board,
    goState.moves,
    goState.currentPlayer,
    goState.winner,
    goState.gameOver,
    goState.blackCaptured,
    goState.whiteCaptured
  );
}

export const goConfig: GameConfig = {
  name: 'go',
  displayName: 'Go (Weiqi)',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildGoMarkdown,
  GameComponent: GoGame,
};

