import { getAllGames } from '../games/registry';
import type { GameConfig, GameState } from '../games/types';

export interface ExportedGame {
  name: string;
  displayName: string;
  initialMarkdown: string;
  currentMarkdown?: string;
  gameState?: GameState;
  componentPath: string;
  componentName: string;
  componentSource?: string;
  markdownSource?: string;
  typesSource?: string;
}

export interface ExportedGamesData {
  version: string;
  exportedAt: string;
  games: ExportedGame[];
}

/**
 * Fetch component source files from API
 */
async function fetchComponentSources(): Promise<Record<string, {
  componentSource?: string;
  markdownSource?: string;
  typesSource?: string;
}>> {
  try {
    const response = await fetch('/api/games/export');
    if (!response.ok) {
      throw new Error('Failed to fetch component sources');
    }
    const data = await response.json();
    const sources: Record<string, {
      componentSource?: string;
      markdownSource?: string;
      typesSource?: string;
    }> = {};
    
    for (const game of data.games) {
      sources[game.name] = {
        componentSource: game.componentSource,
        markdownSource: game.markdownSource,
        typesSource: game.typesSource,
      };
    }
    
    return sources;
  } catch (error) {
    console.warn('Could not fetch component sources:', error);
    return {};
  }
}

/**
 * Export all games to JSON format
 * @param currentGameStates Optional map of game name to current markdown content
 * @param includeSources Whether to include component source files (requires API call)
 */
export async function exportAllGamesToJSON(
  currentGameStates?: Record<string, { markdown: string; gameState?: GameState }>,
  includeSources: boolean = true
): Promise<string> {
  const games = getAllGames();
  const exportedGames: ExportedGame[] = [];
  
  // Fetch component sources if requested
  const componentSources = includeSources ? await fetchComponentSources() : {};

  for (const game of games) {
    const currentData = currentGameStates?.[game.name];
    const sources = componentSources[game.name] || {};
    
    const exportedGame: ExportedGame = {
      name: game.name,
      displayName: game.displayName,
      initialMarkdown: game.initialMarkdown,
      currentMarkdown: currentData?.markdown,
      gameState: currentData?.gameState,
      componentPath: `app/games/${game.name}/${game.name}-func.tsx`,
      componentName: game.GameComponent.displayName || game.GameComponent.name || `${game.name}Game`,
      ...sources,
    };

    exportedGames.push(exportedGame);
  }

  const exportData: ExportedGamesData = {
    version: '1.0',
    exportedAt: new Date().toISOString(),
    games: exportedGames,
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Download all games as JSON file
 * @param currentGameStates Optional map of game name to current markdown content
 * @param includeSources Whether to include component source files (requires API call)
 */
export async function downloadAllGamesJSON(
  currentGameStates?: Record<string, { markdown: string; gameState?: GameState }>,
  includeSources: boolean = true
): Promise<void> {
  const jsonString = await exportAllGamesToJSON(currentGameStates, includeSources);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `all-games-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

