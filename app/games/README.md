# Games Directory Structure

This directory contains all game implementations. Each game has its own folder with the following structure:

```
games/
  ├── types.ts              # Generic game interfaces
  ├── registry.ts           # Game registry system
  ├── gomoku/               # Example: Gomoku game
  │   ├── gomoku-types.ts   # Game-specific types
  │   ├── gomoku-md.ts      # Markdown parsing/generation utilities
  │   ├── gomoku-func.tsx   # Game UI component
  │   └── index.ts          # Game configuration export
  └── README.md             # This file
```

## Adding a New Game

To add a new game, follow these steps:

### 1. Create Game Directory

Create a new folder under `games/` with your game name, e.g., `games/chess/`

### 2. Create Game Types (`your-game-types.ts`)

Define game-specific types:

```typescript
export interface YourGameMove {
  number: number;
  // ... your move properties
  notation: string;
  timestamp?: string;
}

export interface YourGameState {
  // ... your game state properties
  moves: YourGameMove[];
  currentPlayer: string | null;
  winner: string | null;
  gameOver: boolean;
  moveCount: number;
}
```

### 3. Create Markdown Utilities (`your-game-md.ts`)

Implement markdown parsing and generation:

```typescript
import type { YourGameMove, YourGameState } from './your-game-types';

export const INITIAL_MARKDOWN = `# Your Game
...
`;

export function parseMovesFromMarkdown(markdown: string): YourGameMove[] {
  // Parse moves from markdown
}

export function parseGameStateFromMarkdown(markdown: string): YourGameState {
  // Parse full game state from markdown
}

export function buildMarkdown(
  // ... parameters
): string {
  // Generate markdown from game state
}
```

### 4. Create Game Component (`your-game-func.tsx`)

Create the React component for your game UI:

```typescript
'use client';

import type { GameComponentProps } from '../types';
import type { YourGameState } from './your-game-types';

export default function YourGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const yourState = gameState as YourGameState;
  // ... your game UI
}
```

### 5. Create Game Index (`index.ts`)

Export your game configuration:

```typescript
import { 
  INITIAL_MARKDOWN,
  parseGameStateFromMarkdown,
  buildMarkdown,
} from './your-game-md';
import YourGame from './your-game-func';
import type { GameConfig, GameState } from '../types';

function buildYourGameMarkdown(gameState: GameState): string {
  const yourState = gameState as YourGameState;
  return buildMarkdown(/* ... */);
}

export const yourGameConfig: GameConfig = {
  name: 'your-game',
  displayName: 'Your Game',
  initialMarkdown: INITIAL_MARKDOWN,
  parseGameState: parseGameStateFromMarkdown,
  buildMarkdown: buildYourGameMarkdown,
  GameComponent: YourGame,
};
```

### 6. Register Your Game

Add your game to `registry.ts`:

```typescript
import { yourGameConfig } from './your-game';
import { gomokuConfig } from './gomoku';

export const gamesRegistry: Record<string, GameConfig> = {
  gomoku: gomokuConfig,
  'your-game': yourGameConfig, // Add this line
};
```

### 7. Update GameContainer (if needed)

If your game needs special handling, update `GameContainer.tsx` to handle your game's move format.

## Game Interface Requirements

All games must implement the `GameConfig` interface:

- `name`: Unique identifier for the game
- `displayName`: Human-readable name
- `initialMarkdown`: Starting markdown template
- `parseGameState`: Function to parse markdown into game state
- `buildMarkdown`: Function to generate markdown from game state
- `GameComponent`: React component that renders the game UI

The `GameComponent` receives:
- `markdownContent`: Current markdown string
- `onMove`: Callback to make a move (parameters depend on game)
- `onReset`: Callback to reset the game
- `onUndo`: Callback to undo last move
- `gameState`: Current game state object

