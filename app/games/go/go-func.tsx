'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown } from './go-md';
import { BOARD_SIZE, formatSquare, type GoGameState } from './go-types';
import type { GameComponentProps } from '../types';

export default function GoGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const goState = gameState as GoGameState;
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);

  const moves = parseMovesFromMarkdown(markdownContent);
  if (moves.length > 0) {
    const latest = moves[moves.length - 1];
    if (!lastMove || lastMove.row !== latest.row || lastMove.col !== latest.col) {
      setLastMove({ row: latest.row, col: latest.col });
    }
  }

  const handleSquareClick = (row: number, col: number) => {
    if (goState.gameOver || goState.board[row][col] !== null) return;
    onMove(row, col, goState.currentPlayer);
  };

  const isLastMove = (row: number, col: number) => {
    return lastMove && lastMove.row === row && lastMove.col === col;
  };

  const getGridLines = () => {
    const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const cellSize = 20;
    
    for (let i = 0; i < BOARD_SIZE; i++) {
      // Horizontal lines
      lines.push({
        x1: cellSize,
        y1: cellSize + i * cellSize,
        x2: cellSize + (BOARD_SIZE - 1) * cellSize,
        y2: cellSize + i * cellSize,
      });
      // Vertical lines
      lines.push({
        x1: cellSize + i * cellSize,
        y1: cellSize,
        x2: cellSize + i * cellSize,
        y2: cellSize + (BOARD_SIZE - 1) * cellSize,
      });
    }
    
    return lines;
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Go (Weiqi)</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {goState.winner ? (
            <p className="text-2xl font-semibold mb-2">
              🎉 {goState.winner === 'black' ? 'Black' : 'White'} wins!
            </p>
          ) : (
            <p className="text-xl mb-2">
              Current Player: <span className="font-bold text-2xl capitalize">{goState.currentPlayer}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{goState.moveCount}</span></p>
            <p className="mt-1">
              Captured: <span className="font-semibold">Black: {goState.blackCaptured}</span>,{' '}
              <span className="font-semibold">White: {goState.whiteCaptured}</span>
            </p>
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={goState.moveCount === 0 || goState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${goState.moveCount === 0 || goState.gameOver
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

      <div className="flex justify-center overflow-auto">
        <div className="bg-amber-100 dark:bg-amber-900 p-4 rounded-lg shadow-lg">
          <div className="relative" style={{ width: BOARD_SIZE * 20 + 40, height: BOARD_SIZE * 20 + 40 }}>
            <svg className="absolute inset-0" style={{ width: '100%', height: '100%' }}>
              {getGridLines().map((line, index) => (
                <line
                  key={index}
                  x1={line.x1}
                  y1={line.y1}
                  x2={line.x2}
                  y2={line.y2}
                  stroke="black"
                  strokeWidth="1"
                />
              ))}
            </svg>
            {goState.board.map((row, rowIndex) =>
              row.map((stone, colIndex) => {
                const isLast = isLastMove(rowIndex, colIndex);
                const cellSize = 20;
                const x = 20 + colIndex * cellSize;
                const y = 20 + rowIndex * cellSize;
                
                return (
                  <button
                    key={`square-${rowIndex}-${colIndex}`}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                    disabled={goState.gameOver || stone !== null}
                    className={`
                      absolute rounded-full w-4 h-4
                      ${stone === 'black' 
                        ? 'bg-black' 
                        : stone === 'white'
                        ? 'bg-white border-2 border-black'
                        : 'bg-transparent'
                      }
                      ${isLast ? 'ring-2 ring-yellow-400' : ''}
                      ${stone === null && !goState.gameOver ? 'hover:bg-gray-400 cursor-pointer' : 'cursor-not-allowed'}
                    `}
                    style={{
                      left: `${x - 8}px`,
                      top: `${y - 8}px`,
                    }}
                    title={formatSquare(rowIndex, colIndex)}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

