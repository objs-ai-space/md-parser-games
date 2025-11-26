import type { ComponentType } from 'react';

/**
 * Generic game interface that all games must implement
 */
export interface GameMove {
  number: number;
  notation: string;
  timestamp?: string;
}

export interface GameState {
  moves: GameMove[];
  currentPlayer: string | null;
  winner: string | null;
  gameOver: boolean;
  moveCount: number;
  [key: string]: any; // Allow games to have additional state
}

export interface GameComponentProps {
  markdownContent: string;
  onMove: (...args: any[]) => void;
  onReset: () => void;
  onUndo: () => void;
  gameState: GameState;
}

export interface GameConfig {
  name: string;
  displayName: string;
  initialMarkdown: string;
  parseGameState: (markdown: string) => GameState;
  buildMarkdown: (gameState: GameState) => string;
  GameComponent: ComponentType<GameComponentProps>;
}

