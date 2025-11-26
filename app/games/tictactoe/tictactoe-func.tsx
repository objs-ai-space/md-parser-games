'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown } from './tictactoe-md';
import { BOARD_SIZE, type TicTacToeGameState } from './tictactoe-types';
import type { GameComponentProps } from '../types';

export default function TicTacToeGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const tttState = gameState as TicTacToeGameState;
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);

  const moves = parseMovesFromMarkdown(markdownContent);
  if (moves.length > 0) {
    const latest = moves[moves.length - 1];
    if (!lastMove || lastMove.row !== latest.row || lastMove.col !== latest.col) {
      setLastMove({ row: latest.row, col: latest.col });
    }
  }

  const handleCellClick = (row: number, col: number) => {
    if (tttState.gameOver || tttState.board[row][col] !== null) return;
    onMove(row, col, tttState.currentPlayer);
  };

  const isLastMove = (row: number, col: number) => {
    return lastMove && lastMove.row === row && lastMove.col === col;
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Tic-Tac-Toe</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {tttState.winner ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 Player {tttState.winner} wins!
            </p>
          ) : tttState.gameOver ? (
            <p className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              🤝 Draw
            </p>
          ) : (
            <p className="text-xl mb-2">
              Current Player: <span className="font-bold text-2xl">{tttState.currentPlayer}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{tttState.moveCount}</span></p>
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={tttState.moveCount === 0 || tttState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${tttState.moveCount === 0 || tttState.gameOver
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

      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE + 1}, minmax(0, 1fr))` }}>
          <div></div>
          {Array.from({ length: BOARD_SIZE }, (_, i) => (
            <div key={`col-${i}`} className="text-center text-xs font-semibold text-gray-600 dark:text-gray-400 h-6 flex items-center justify-center">
              {String.fromCharCode(65 + i)}
            </div>
          ))}

          {tttState.board.map((row, rowIndex) => (
            <div key={`row-${rowIndex}`} className="contents">
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 w-6 flex items-center justify-center">
                {rowIndex + 1}
              </div>
              {row.map((cell, colIndex) => {
                const isLast = isLastMove(rowIndex, colIndex);
                return (
                  <button
                    key={`cell-${rowIndex}-${colIndex}`}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    disabled={tttState.gameOver || cell !== null}
                    className={`
                      w-20 h-20 border-2 rounded-lg
                      flex items-center justify-center
                      font-bold text-3xl
                      transition-all duration-200
                      ${isLast 
                        ? 'ring-4 ring-yellow-400 dark:ring-yellow-500 border-yellow-400' 
                        : 'border-gray-300 dark:border-gray-600'
                      }
                      ${cell === 'X' 
                        ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300' 
                        : cell === 'O' 
                        ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                        : 'bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'
                      }
                      ${tttState.gameOver || cell !== null ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-105'}
                    `}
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
  );
}

