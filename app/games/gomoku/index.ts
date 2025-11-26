import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
  parseMovesFromMarkdown,
  type GomokuGameState,
  type GomokuMove
} from './gomoku-md';
import GomokuGame from './gomoku-func';
import type { GameConfig, GameState } from '../types';

function buildGomokuMarkdown(gameState: GameState): string {
  const gomokuState = gameState as GomokuGameState;
  return buildMarkdown(
    gomokuState.board,
    gomokuState.moves,
    gomokuState.currentPlayer,
    gomokuState.winner,
    gomokuState.gameOver
  );
}

export const gomokuConfig: GameConfig = {
  name: 'gomoku',
  displayName: 'Gomoku',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildGomokuMarkdown,
  GameComponent: GomokuGame,
};

