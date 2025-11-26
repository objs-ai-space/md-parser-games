'use client';

import { useEffect, useState } from 'react';
import { parseMovesFromMarkdown } from './gomoku-md';
import { BOARD_SIZE, type GomokuGameState } from './gomoku-types';
import type { GameComponentProps } from '../types';

type Player = 'X' | 'O' | null;

export default function GomokuGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const gomokuState = gameState as GomokuGameState;
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);

  useEffect(() => {
    const moves = parseMovesFromMarkdown(markdownContent);
    if (moves.length > 0) {
      const latest = moves[moves.length - 1];
      setLastMove({ row: latest.row, col: latest.col });
    } else {
      setLastMove(null);
    }
  }, [markdownContent]);

  const handleCellClick = (row: number, col: number) => {
    if (gomokuState.gameOver || gomokuState.board[row][col] !== null) return;
    onMove(row, col, gomokuState.currentPlayer);
  };

  const getCellLabel = (row: number, col: number) => {
    const colLetter = String.fromCharCode(65 + col);
    return `${colLetter}${row + 1}`;
  };

  const isLastMove = (row: number, col: number) => {
    return lastMove && lastMove.row === row && lastMove.col === col;
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      {/* Header with game info and controls */}
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Gomoku Game</h2>
        
        {/* Game Status */}
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {gomokuState.winner ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 Player {gomokuState.winner} wins!
            </p>
          ) : gomokuState.gameOver ? (
            <p className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              🤝 Draw - Board is full
            </p>
          ) : (
            <p className="text-xl mb-2">
              Current Player: <span className="font-bold text-2xl">{gomokuState.currentPlayer}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{gomokuState.moveCount}</span></p>
            {gomokuState.moves.length > 0 && (
              <p className="mt-1">
                Last Move: {gomokuState.moves[gomokuState.moves.length - 1].notation}
                {gomokuState.moves[gomokuState.moves.length - 1].timestamp && (
                  <span className="ml-2 text-xs">
                    ({gomokuState.moves[gomokuState.moves.length - 1].timestamp})
                  </span>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={gomokuState.moveCount === 0 || gomokuState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${gomokuState.moveCount === 0 || gomokuState.gameOver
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
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE + 1}, minmax(0, 1fr))` }}>
            {/* Column labels */}
            <div></div>
            {Array.from({ length: BOARD_SIZE }, (_, i) => (
              <div key={`col-label-${i}`} className="text-center text-xs font-semibold text-gray-600 dark:text-gray-400 h-6 flex items-center justify-center">
                {String.fromCharCode(65 + i)}
              </div>
            ))}

            {gomokuState.board.map((row, rowIndex) => (
              <div key={`row-${rowIndex}`} className="contents">
                {/* Row label */}
                <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 w-6 flex items-center justify-center">
                  {rowIndex + 1}
                </div>
                {row.map((cell, colIndex) => {
                  const isLast = isLastMove(rowIndex, colIndex);
                  return (
                    <button
                      key={`cell-${rowIndex}-${colIndex}`}
                      onClick={() => handleCellClick(rowIndex, colIndex)}
                      disabled={gomokuState.gameOver || cell !== null}
                      className={`
                        w-12 h-12 border-2 
                        flex items-center justify-center
                        font-bold text-lg
                        transition-all duration-200
                        ${isLast 
                          ? 'border-yellow-400 dark:border-yellow-500 ring-2 ring-yellow-300 dark:ring-yellow-600' 
                          : 'border-gray-300 dark:border-gray-600'
                        }
                        ${cell === 'X' 
                          ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' 
                          : cell === 'O' 
                          ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                          : 'bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                        }
                        ${gomokuState.gameOver || cell !== null ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-105'}
                      `}
                      title={getCellLabel(rowIndex, colIndex)}
                    >
                      {cell || ''}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Move History */}
      {gomokuState.moves.length > 0 && (
        <div className="mt-6 max-w-md mx-auto">
          <h3 className="text-lg font-semibold mb-2 text-center">Recent Moves</h3>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow max-h-40 overflow-y-auto">
            <div className="flex flex-wrap gap-2 text-sm">
              {gomokuState.moves.slice(-10).reverse().map((move) => (
                <div
                  key={move.number}
                  className={`
                    px-2 py-1 rounded
                    ${move.player === 'X' 
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' 
                      : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                    }
                  `}
                >
                  {move.number}. {move.player}: {move.notation}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 text-center">
        <p>💡 <strong>Tip:</strong> Changes in the markdown editor sync in real-time!</p>
        <p className="mt-1">Click on a cell to make a move, or edit the markdown directly</p>
      </div>
    </div>
  );
}

