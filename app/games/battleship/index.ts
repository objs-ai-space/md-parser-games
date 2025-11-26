import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './battleship-md';
import BattleshipGame from './battleship-func';
import type { GameConfig, GameState } from '../types';
import type { BattleshipGameState } from './battleship-types';

function buildBattleshipMarkdown(gameState: GameState): string {
  const battleshipState = gameState as BattleshipGameState;
  return buildMarkdown(
    battleshipState.player1Board,
    battleshipState.player2Board,
    battleshipState.moves,
    battleshipState.phase,
    battleshipState.currentPlayer,
    battleshipState.winner,
    battleshipState.gameOver,
    battleshipState.seed
  );
}

export const battleshipConfig: GameConfig = {
  name: 'battleship',
  displayName: 'Battleship',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildBattleshipMarkdown,
  GameComponent: BattleshipGame,
};

