import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './sudoku-md';
import SudokuGame from './sudoku-func';
import type { GameConfig, GameState } from '../types';
import type { SudokuGameState } from './sudoku-types';

function buildSudokuMarkdown(gameState: GameState): string {
  const sudokuState = gameState as SudokuGameState;
  return buildMarkdown(
    sudokuState.board,
    sudokuState.moves,
    sudokuState.isValid,
    sudokuState.gameOver,
    sudokuState.seed
  );
}

export const sudokuConfig: GameConfig = {
  name: 'sudoku',
  displayName: 'Sudoku',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildSudokuMarkdown,
  GameComponent: SudokuGame,
};

