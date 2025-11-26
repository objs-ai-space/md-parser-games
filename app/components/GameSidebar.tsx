'use client';

import { getAllGames } from '../games/registry';
import type { GameConfig } from '../games/types';

interface GameSidebarProps {
  currentGame: string;
  onGameChange: (gameName: string) => void;
  onExportAll: () => void;
}

export default function GameSidebar({ currentGame, onGameChange, onExportAll }: GameSidebarProps) {
  const games = getAllGames();

  return (
    <div className="w-64 bg-gray-100 dark:bg-gray-800 border-r border-gray-300 dark:border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-300 dark:border-gray-700">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">Games</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Select a game to play</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2">
        <div className="space-y-2">
          {games.map((game: GameConfig) => (
            <button
              key={game.name}
              onClick={() => onGameChange(game.name)}
              className={`
                w-full text-left px-4 py-3 rounded-lg transition-colors
                ${
                  currentGame === game.name
                    ? 'bg-blue-500 text-white shadow-md'
                    : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 hover:bg-gray-200 dark:hover:bg-gray-600'
                }
              `}
            >
              <div className="font-semibold">{game.displayName}</div>
              <div className={`text-xs mt-1 ${
                currentGame === game.name 
                  ? 'text-blue-100' 
                  : 'text-gray-500 dark:text-gray-400'
              }`}>
                {game.name}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-gray-300 dark:border-gray-700 space-y-3">
        <button
          onClick={onExportAll}
          className="w-full px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-semibold transition-colors text-sm flex items-center justify-center gap-2"
          title="Export all games (markdown + components) to JSON"
        >
          <span>📥</span>
          <span>Export All Games</span>
        </button>
        <div className="text-xs text-gray-500 dark:text-gray-400">
          <p className="font-semibold mb-1">How it works:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Select a game from the list</li>
            <li>Play via the board or edit markdown</li>
            <li>Changes sync in real-time</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

