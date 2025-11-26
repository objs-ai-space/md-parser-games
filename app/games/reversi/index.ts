import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './reversi-md';
import ReversiGame from './reversi-func';
import type { GameConfig, GameState } from '../types';
import type { ReversiGameState } from './reversi-types';

function buildReversiMarkdown(gameState: GameState): string {
  const reversiState = gameState as ReversiGameState;
  return buildMarkdown(
    reversiState.board,
    reversiState.moves,
    reversiState.currentPlayer,
    reversiState.winner,
    reversiState.gameOver,
    reversiState.blackScore,
    reversiState.whiteScore
  );
}

export const reversiConfig: GameConfig = {
  name: 'reversi',
  displayName: 'Reversi (Othello)',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildReversiMarkdown,
  GameComponent: ReversiGame,
};

