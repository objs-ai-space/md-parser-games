'use client';

import { useEffect, useState } from 'react';
import { parseMovesFromMarkdown } from './connect4-md';
import { ROWS, COLS, type Connect4GameState } from './connect4-types';
import type { GameComponentProps } from '../types';

export default function Connect4Game({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const connect4State = gameState as unknown as Connect4GameState;
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);
  const [hoveredColumn, setHoveredColumn] = useState<number | null>(null);

  useEffect(() => {
    const moves = parseMovesFromMarkdown(markdownContent);
    if (moves.length > 0) {
      const latest = moves[moves.length - 1];
      if (latest.row >= 0) {
        setLastMove({ row: latest.row, col: latest.column });
      }
    } else {
      setLastMove(null);
    }
  }, [markdownContent]);

  const handleColumnClick = (col: number) => {
    if (connect4State.gameOver) return;
    
    // Check if column is full
    if (connect4State.board[0][col] !== null) return;
    
    onMove(col, connect4State.currentPlayer);
  };

  const getLowestEmptyRow = (col: number): number => {
    for (let row = ROWS - 1; row >= 0; row--) {
      if (connect4State.board[row][col] === null) {
        return row;
      }
    }
    return -1;
  };

  const isLastMove = (row: number, col: number) => {
    return lastMove && lastMove.row === row && lastMove.col === col;
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      {/* Header */}
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Connect 4</h2>
        
        {/* Game Status */}
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {connect4State.winner ? (
            <p className="text-2xl font-semibold mb-2">
              {connect4State.winner === 'R' ? (
                <span className="text-red-600 dark:text-red-400">🎉 Red wins!</span>
              ) : (
                <span className="text-yellow-600 dark:text-yellow-400">🎉 Yellow wins!</span>
              )}
            </p>
          ) : connect4State.gameOver ? (
            <p className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              🤝 Draw - Board is full
            </p>
          ) : (
            <p className="text-xl mb-2">
              Current Player:{' '}
              {connect4State.currentPlayer === 'R' ? (
                <span className="font-bold text-2xl text-red-600 dark:text-red-400">🔴 Red</span>
              ) : (
                <span className="font-bold text-2xl text-yellow-600 dark:text-yellow-400">🟡 Yellow</span>
              )}
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{connect4State.moveCount}</span></p>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={connect4State.moveCount === 0 || connect4State.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${connect4State.moveCount === 0 || connect4State.gameOver
                ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-600 cursor-not-allowed'
                : 'bg-yellow-500 hover:bg-yellow-600 text-white'
              }
            `}
          >
            ↶ Undo Last Move
          </button>
          <button
            onClick={onReset}
            className="px-4 py-2 rounded-lg font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors"
          >
            🔄 Reset Game
          </button>
        </div>
      </div>

      {/* Game Board */}
      <div className="flex justify-center">
        <div className="bg-blue-600 dark:bg-blue-800 p-4 rounded-lg shadow-lg">
          {/* Column headers with hover effect */}
          <div className="grid gap-1 mb-1" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
            {Array.from({ length: COLS }, (_, col) => {
              const isEmpty = connect4State.board[0][col] === null;
              const hoverRow = hoveredColumn === col ? getLowestEmptyRow(col) : -1;
              
              return (
                <button
                  key={`col-header-${col}`}
                  onClick={() => handleColumnClick(col)}
                  onMouseEnter={() => setHoveredColumn(col)}
                  onMouseLeave={() => setHoveredColumn(null)}
                  disabled={connect4State.gameOver || !isEmpty}
                  className={`
                    h-12 w-16 rounded-full transition-all
                    ${isEmpty && !connect4State.gameOver
                      ? 'bg-white/20 hover:bg-white/40 cursor-pointer'
                      : 'bg-transparent cursor-not-allowed'
                    }
                  `}
                  title={`Column ${col + 1}`}
                >
                  {hoverRow >= 0 && isEmpty && (
                    <div className={`
                      w-12 h-12 rounded-full border-4 border-dashed
                      ${connect4State.currentPlayer === 'R' 
                        ? 'border-red-400 bg-red-200/50' 
                        : 'border-yellow-400 bg-yellow-200/50'
                      }
                    `} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Board */}
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
            {connect4State.board.map((row, rowIndex) => (
              <div key={`row-${rowIndex}`} className="contents">
                {row.map((cell, colIndex) => {
                  const isLast = isLastMove(rowIndex, colIndex);
                  
                  return (
                    <div
                      key={`cell-${rowIndex}-${colIndex}`}
                      className={`
                        w-16 h-16 rounded-full border-4 border-blue-800 dark:border-blue-900
                        flex items-center justify-center
                        bg-blue-500 dark:bg-blue-700
                        transition-all duration-200
                        ${isLast ? 'ring-4 ring-yellow-400 dark:ring-yellow-500 scale-110' : ''}
                      `}
                    >
                      {cell === 'R' && (
                        <div className="w-12 h-12 rounded-full bg-red-600 dark:bg-red-500 shadow-lg" />
                      )}
                      {cell === 'Y' && (
                        <div className="w-12 h-12 rounded-full bg-yellow-400 dark:bg-yellow-500 shadow-lg" />
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Move History */}
      {connect4State.moves.length > 0 && (
        <div className="mt-6 max-w-md mx-auto">
          <h3 className="text-lg font-semibold mb-2 text-center">Recent Moves</h3>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow max-h-40 overflow-y-auto">
            <div className="flex flex-wrap gap-2 text-sm">
              {connect4State.moves.slice(-10).reverse().map((move) => (
                <div
                  key={move.number}
                  className={`
                    px-2 py-1 rounded
                    ${move.player === 'R' 
                      ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300' 
                      : 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
                    }
                  `}
                >
                  {move.number}. {move.player}: Col {move.column + 1}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 text-center">
        <p>💡 <strong>Tip:</strong> Click on a column header to drop your piece!</p>
        <p className="mt-1">Changes in the markdown editor sync in real-time</p>
      </div>
    </div>
  );
}

