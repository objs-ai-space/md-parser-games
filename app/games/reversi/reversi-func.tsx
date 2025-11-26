'use client';

import { useState, useEffect } from 'react';
import { parseMovesFromMarkdown, getFlippedSquares } from './reversi-md';
import { BOARD_SIZE, formatSquare, type ReversiGameState, type Player } from './reversi-types';
import type { GameComponentProps } from '../types';

export default function ReversiGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const reversiState = gameState as ReversiGameState;
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);
  const [validMoves, setValidMoves] = useState<Array<{ row: number; col: number }>>([]);

  const moves = parseMovesFromMarkdown(markdownContent);
  if (moves.length > 0) {
    const latest = moves[moves.length - 1];
    if (!lastMove || lastMove.row !== latest.row || lastMove.col !== latest.col) {
      setLastMove({ row: latest.row, col: latest.col });
    }
  }

  // Calculate valid moves
  const calculateValidMoves = () => {
    const valid: Array<{ row: number; col: number }> = [];
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (reversiState.board[row][col] === null) {
          // Check if this is a valid move
          const flipped = getFlippedSquares(reversiState.board, row, col, reversiState.currentPlayer);
          if (flipped.length > 0) {
            valid.push({ row, col });
          }
        }
      }
    }
    setValidMoves(valid);
  };

  useEffect(() => {
    calculateValidMoves();
  }, [reversiState.board, reversiState.currentPlayer]);

  const handleSquareClick = (row: number, col: number) => {
    if (reversiState.gameOver || reversiState.board[row][col] !== null) return;
    
    const isValid = validMoves.some(m => m.row === row && m.col === col);
    if (isValid) {
      onMove(row, col, reversiState.currentPlayer);
    }
  };

  const isLastMove = (row: number, col: number) => {
    return lastMove && lastMove.row === row && lastMove.col === col;
  };

  const isValidMoveSquare = (row: number, col: number) => {
    return validMoves.some(m => m.row === row && m.col === col);
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Reversi (Othello)</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {reversiState.winner ? (
            <p className="text-2xl font-semibold mb-2">
              {reversiState.winner === 'black' ? (
                <span className="text-gray-800 dark:text-gray-200">🎉 Black wins!</span>
              ) : (
                <span className="text-gray-200 dark:text-gray-300">🎉 White wins!</span>
              )}
            </p>
          ) : (
            <p className="text-xl mb-2">
              Current Player: <span className="font-bold text-2xl capitalize">{reversiState.currentPlayer}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{reversiState.moveCount}</span></p>
            <p className="mt-1">
              Scores: <span className="font-semibold">Black: {reversiState.blackScore}</span>,{' '}
              <span className="font-semibold">White: {reversiState.whiteScore}</span>
            </p>
            {validMoves.length === 0 && !reversiState.gameOver && (
              <p className="mt-1 text-yellow-600">No valid moves - turn skipped</p>
            )}
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={reversiState.moveCount === 0 || reversiState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${reversiState.moveCount === 0 || reversiState.gameOver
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
        <div className="bg-green-700 dark:bg-green-900 p-4 rounded-lg shadow-lg">
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE + 1}, minmax(0, 1fr))` }}>
            <div></div>
            {Array.from({ length: BOARD_SIZE }, (_, i) => (
              <div key={`col-${i}`} className="text-center text-sm font-semibold text-white h-8 flex items-center justify-center">
                {String.fromCharCode(65 + i)}
              </div>
            ))}

            {reversiState.board.map((row, rowIndex) => (
              <div key={`row-${rowIndex}`} className="contents">
                <div className="text-sm font-semibold text-white w-8 flex items-center justify-center">
                  {BOARD_SIZE - rowIndex}
                </div>
                {row.map((piece, colIndex) => {
                  const isLast = isLastMove(rowIndex, colIndex);
                  const isValid = isValidMoveSquare(rowIndex, colIndex);
                  
                  return (
                    <button
                      key={`square-${rowIndex}-${colIndex}`}
                      onClick={() => handleSquareClick(rowIndex, colIndex)}
                      disabled={reversiState.gameOver || piece !== null || !isValid}
                      className={`
                        w-16 h-16 border-2 rounded-full
                        flex items-center justify-center
                        text-3xl
                        transition-all duration-200
                        bg-green-600 dark:bg-green-800
                        ${isLast 
                          ? 'ring-4 ring-yellow-400 dark:ring-yellow-500 border-yellow-400' 
                          : isValid && !reversiState.gameOver
                          ? 'ring-2 ring-blue-400 dark:ring-blue-500 border-blue-400 hover:bg-green-500'
                          : 'border-green-700 dark:border-green-900'
                        }
                        ${reversiState.gameOver || piece !== null || !isValid ? 'cursor-not-allowed' : 'cursor-pointer'}
                      `}
                      title={formatSquare(rowIndex, colIndex)}
                    >
                      {piece === 'black' && '⚫'}
                      {piece === 'white' && '⚪'}
                      {!piece && isValid && !reversiState.gameOver && (
                        <span className="text-xs text-blue-300">●</span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

