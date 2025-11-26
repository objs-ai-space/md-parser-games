'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown } from './mancala-md';
import { PITS_PER_PLAYER, type MancalaGameState, type Player } from './mancala-types';
import type { GameComponentProps } from '../types';

export default function MancalaGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const mancalaState = gameState as MancalaGameState;
  const [lastMove, setLastMove] = useState<{ player: Player; pit: number } | null>(null);

  const moves = parseMovesFromMarkdown(markdownContent);
  if (moves.length > 0) {
    const latest = moves[moves.length - 1];
    if (!lastMove || lastMove.player !== latest.player || lastMove.pit !== latest.pit) {
      setLastMove({ player: latest.player, pit: latest.pit });
    }
  }

  const handlePitClick = (pitIndex: number, player: Player) => {
    if (mancalaState.gameOver || mancalaState.currentPlayer !== player) return;
    if (mancalaState.pits[pitIndex] === 0) return;
    
    onMove(pitIndex, player);
  };

  const getPitIndex = (player: Player, pit: number): number => {
    if (player === 'player1') {
      return pit;
    } else {
      return PITS_PER_PLAYER + (PITS_PER_PLAYER - 1 - pit);
    }
  };

  const renderPlayerBoard = (player: Player, isTop: boolean) => {
    const pits = player === 'player1' 
      ? mancalaState.pits.slice(0, PITS_PER_PLAYER)
      : mancalaState.pits.slice(PITS_PER_PLAYER).reverse();
    const store = player === 'player1' ? mancalaState.stores[0] : mancalaState.stores[1];
    const isCurrentPlayer = mancalaState.currentPlayer === player;
    
    return (
      <div className={`flex items-center ${isTop ? 'flex-row-reverse' : ''}`}>
        {/* Store */}
        <div className={`
          w-24 h-32 mx-4 rounded-lg border-4
          flex items-center justify-center
          text-2xl font-bold
          ${isCurrentPlayer && !mancalaState.gameOver 
            ? 'border-blue-500 bg-blue-100 dark:bg-blue-900' 
            : 'border-gray-400 bg-gray-100 dark:bg-gray-800'
          }
        `}>
          {store}
        </div>
        
        {/* Pits */}
        <div className={`flex gap-2 ${isTop ? 'flex-row-reverse' : ''}`}>
          {pits.map((seeds, index) => {
            const pit = isTop ? PITS_PER_PLAYER - 1 - index : index;
            const pitIndex = getPitIndex(player, pit);
            const isLast = lastMove && lastMove.player === player && lastMove.pit === pit;
            const canClick = isCurrentPlayer && seeds > 0 && !mancalaState.gameOver;
            
            return (
              <button
                key={`pit-${player}-${pit}`}
                onClick={() => handlePitClick(pitIndex, player)}
                disabled={!canClick}
                className={`
                  w-20 h-20 rounded-full border-4
                  flex items-center justify-center
                  text-xl font-bold
                  transition-all
                  ${isLast 
                    ? 'ring-4 ring-yellow-400 border-yellow-500' 
                    : canClick
                    ? 'border-blue-500 bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800 cursor-pointer'
                    : 'border-gray-400 bg-gray-100 dark:bg-gray-800 cursor-not-allowed'
                  }
                `}
                title={`Pit ${pit + 1}`}
              >
                {seeds}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Mancala</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {mancalaState.winner ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 {mancalaState.winner === 'player1' ? 'Player 1' : 'Player 2'} wins!
            </p>
          ) : (
            <p className="text-xl mb-2">
              Current Player: <span className="font-bold text-2xl">Player {mancalaState.currentPlayer === 'player1' ? '1' : '2'}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{mancalaState.moveCount}</span></p>
            <p className="mt-1">
              Scores: <span className="font-semibold">Player 1: {mancalaState.stores[0]}</span>,{' '}
              <span className="font-semibold">Player 2: {mancalaState.stores[1]}</span>
            </p>
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={mancalaState.moveCount === 0 || mancalaState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${mancalaState.moveCount === 0 || mancalaState.gameOver
                ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-yellow-500 hover:bg-yellow-600 text-white'
              }
            `}
          >
            ↶ Undo
          </button>
          <button
            onClick={onReset}
            className="px-4 py-2 rounded-lg font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors"
          >
            🔄 Reset
          </button>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 max-w-4xl mx-auto">
        {renderPlayerBoard('player2', true)}
        {renderPlayerBoard('player1', false)}
      </div>
    </div>
  );
}

