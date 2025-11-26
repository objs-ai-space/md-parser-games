'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown } from './sudoku-md';
import { BOARD_SIZE, BOX_SIZE, formatPosition, type SudokuGameState } from './sudoku-types';
import type { GameComponentProps } from '../types';

export default function SudokuGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const sudokuState = gameState as SudokuGameState;
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [inputValue, setInputValue] = useState<string>('');

  const handleCellClick = (row: number, col: number) => {
    if (sudokuState.board[row][col].isGiven) return;
    setSelectedCell({ row, col });
    setInputValue('');
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell) return;
    const { row, col } = selectedCell;
    if (sudokuState.board[row][col].isGiven) return;
    
    onMove(row, col, num);
    setSelectedCell(null);
    setInputValue('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (!selectedCell) return;
    const num = parseInt(e.key);
    if (num >= 1 && num <= 9) {
      handleNumberInput(num);
    } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
      onMove(selectedCell.row, selectedCell.col, null);
      setSelectedCell(null);
      setInputValue('');
    }
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Sudoku</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {sudokuState.gameOver ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 Puzzle Complete!
            </p>
          ) : (
            <p className="text-xl mb-2">
              {sudokuState.isValid ? (
                <span className="text-green-600">✓ Valid</span>
              ) : (
                <span className="text-red-600">✗ Invalid</span>
              )}
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{sudokuState.moveCount}</span></p>
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={sudokuState.moveCount === 0 || sudokuState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${sudokuState.moveCount === 0 || sudokuState.gameOver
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

      <div className="flex justify-center">
        <div 
          className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg"
          onKeyDown={handleKeyPress}
          tabIndex={0}
        >
          <div className="grid gap-0 border-2 border-gray-800 dark:border-gray-200" 
               style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, minmax(0, 1fr))` }}>
            {sudokuState.board.map((row, rowIndex) => 
              row.map((cell, colIndex) => {
                const isSelected = selectedCell?.row === rowIndex && selectedCell?.col === colIndex;
                const boxRow = Math.floor(rowIndex / BOX_SIZE);
                const boxCol = Math.floor(colIndex / BOX_SIZE);
                const isBoxBorder = boxRow % BOX_SIZE === 0 || boxCol % BOX_SIZE === 0;
                
                return (
                  <button
                    key={`cell-${rowIndex}-${colIndex}`}
                    onClick={() => handleCellClick(rowIndex, colIndex)}
                    disabled={cell.isGiven || sudokuState.gameOver}
                    className={`
                      w-12 h-12 border border-gray-300 dark:border-gray-600
                      flex items-center justify-center
                      text-xl font-semibold
                      transition-all
                      ${isSelected 
                        ? 'bg-blue-200 dark:bg-blue-800 ring-2 ring-blue-500' 
                        : cell.isGiven
                        ? 'bg-gray-100 dark:bg-gray-700 font-bold'
                        : 'bg-white dark:bg-gray-800'
                      }
                      ${!cell.isValid && cell.value !== null 
                        ? 'text-red-600 dark:text-red-400' 
                        : cell.isGiven
                        ? 'text-gray-800 dark:text-gray-200'
                        : 'text-blue-600 dark:text-blue-400'
                      }
                      ${boxRow % BOX_SIZE === 0 && rowIndex > 0 ? 'border-t-2 border-gray-800 dark:border-gray-200' : ''}
                      ${boxCol % BOX_SIZE === 0 && colIndex > 0 ? 'border-l-2 border-gray-800 dark:border-gray-200' : ''}
                      ${cell.isGiven ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700'}
                    `}
                    title={formatPosition(rowIndex, colIndex)}
                  >
                    {cell.value}
                  </button>
                );
              })
            )}
          </div>
          
          {selectedCell && !sudokuState.gameOver && (
            <div className="mt-4 flex gap-2 justify-center">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button
                  key={num}
                  onClick={() => handleNumberInput(num)}
                  className="w-10 h-10 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-semibold transition-colors"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={() => {
                  onMove(selectedCell.row, selectedCell.col, null);
                  setSelectedCell(null);
                }}
                className="w-10 h-10 bg-red-500 hover:bg-red-600 text-white rounded-lg font-semibold transition-colors"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

