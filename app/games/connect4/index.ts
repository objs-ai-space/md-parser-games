import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './connect4-md';
import Connect4Game from './connect4-func';
import type { GameConfig, GameState } from '../types';
import type { Connect4GameState } from './connect4-types';

function buildConnect4Markdown(gameState: GameState): string {
  const connect4State = gameState as Connect4GameState;
  return buildMarkdown(
    connect4State.board,
    connect4State.moves,
    connect4State.currentPlayer,
    connect4State.winner,
    connect4State.gameOver
  );
}

export const connect4Config: GameConfig = {
  name: 'connect4',
  displayName: 'Connect 4',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildConnect4Markdown,
  GameComponent: Connect4Game,
};

