import { gomokuConfig } from './gomoku';
import { chessConfig } from './chess';
import { blackjackConfig } from './blackjack';
import { connect4Config } from './connect4';
import { tictactoeConfig } from './tictactoe';
import { checkersConfig } from './checkers';
import { reversiConfig } from './reversi';
import { battleshipConfig } from './battleship';
import { sudokuConfig } from './sudoku';
import { wordleConfig } from './wordle';
import { mancalaConfig } from './mancala';
import { goConfig } from './go';
import { mastermindConfig } from './mastermind';
import type { GameConfig } from './types';

export const gamesRegistry: Record<string, GameConfig> = {
  gomoku: gomokuConfig,
  chess: chessConfig,
  blackjack: blackjackConfig,
  connect4: connect4Config,
  tictactoe: tictactoeConfig,
  checkers: checkersConfig,
  reversi: reversiConfig,
  battleship: battleshipConfig,
  sudoku: sudokuConfig,
  wordle: wordleConfig,
  mancala: mancalaConfig,
  go: goConfig,
  mastermind: mastermindConfig,
};

export function getGame(name: string): GameConfig | undefined {
  return gamesRegistry[name];
}

export function getAllGames(): GameConfig[] {
  return Object.values(gamesRegistry);
}

export function registerGame(config: GameConfig): void {
  gamesRegistry[config.name] = config;
}

