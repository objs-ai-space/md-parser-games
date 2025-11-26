import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './chess-md';
import ChessGame from './chess-func';
import type { GameConfig, GameState } from '../types';
import type { ChessGameState } from './chess-types';

function buildChessMarkdown(gameState: GameState): string {
  const chessState = gameState as ChessGameState;
  return buildMarkdown(
    chessState.board,
    chessState.moves,
    chessState.currentPlayer,
    chessState.winner,
    chessState.gameOver
  );
}

export const chessConfig: GameConfig = {
  name: 'chess',
  displayName: 'Chess',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildChessMarkdown,
  GameComponent: ChessGame,
};

