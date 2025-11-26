import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './tictactoe-md';
import TicTacToeGame from './tictactoe-func';
import type { GameConfig, GameState } from '../types';
import type { TicTacToeGameState } from './tictactoe-types';

function buildTicTacToeMarkdown(gameState: GameState): string {
  const tttState = gameState as TicTacToeGameState;
  return buildMarkdown(
    tttState.board,
    tttState.moves,
    tttState.currentPlayer,
    tttState.winner,
    tttState.gameOver
  );
}

export const tictactoeConfig: GameConfig = {
  name: 'tictactoe',
  displayName: 'Tic-Tac-Toe',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildTicTacToeMarkdown,
  GameComponent: TicTacToeGame,
};

