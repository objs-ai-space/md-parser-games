import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './mancala-md';
import MancalaGame from './mancala-func';
import type { GameConfig, GameState } from '../types';
import type { MancalaGameState } from './mancala-types';

function buildMancalaMarkdown(gameState: GameState): string {
  const mancalaState = gameState as MancalaGameState;
  return buildMarkdown(
    mancalaState.pits,
    mancalaState.stores,
    mancalaState.moves,
    mancalaState.currentPlayer,
    mancalaState.winner,
    mancalaState.gameOver
  );
}

export const mancalaConfig: GameConfig = {
  name: 'mancala',
  displayName: 'Mancala',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildMancalaMarkdown,
  GameComponent: MancalaGame,
};

