import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './blackjack-md';
import BlackjackGame from './blackjack-func';
import type { GameConfig, GameState } from '../types';
import type { BlackjackGameState } from './blackjack-types';

function buildBlackjackMarkdown(gameState: GameState): string {
  const blackjackState = gameState as BlackjackGameState;
  return buildMarkdown(
    blackjackState.playerHand,
    blackjackState.dealerHand,
    blackjackState.moves,
    blackjackState.gamePhase,
    blackjackState.winner,
    blackjackState.gameOver,
    blackjackState.deckSeed,
    blackjackState.deckIndex
  );
}

export const blackjackConfig: GameConfig = {
  name: 'blackjack',
  displayName: 'Blackjack',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildBlackjackMarkdown,
  GameComponent: BlackjackGame,
};

