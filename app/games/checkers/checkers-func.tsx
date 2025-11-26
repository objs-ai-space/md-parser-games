'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown } from './checkers-md';
import { BOARD_SIZE, parseSquare, formatSquare, type CheckersGameState, type PieceColor } from './checkers-types';
import type { GameComponentProps } from '../types';

export default function CheckersGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const checkersState = gameState as CheckersGameState;
  const [selectedSquare, setSelectedSquare] = useState<{ row: number; col: number } | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);

  const moves = parseMovesFromMarkdown(markdownContent);
  if (moves.length > 0) {
    const latest = moves[moves.length - 1];
    if (!lastMove || lastMove.from !== latest.from || lastMove.to !== latest.to) {
      setLastMove({ from: latest.from, to: latest.to });
    }
  }

  const handleSquareClick = (row: number, col: number) => {
    const square = checkersState.board[row][col];
    const squareNotation = formatSquare(row, col);

    if (selectedSquare) {
      const selectedPiece = checkersState.board[selectedSquare.row][selectedSquare.col];
      
      if (selectedSquare.row === row && selectedSquare.col === col) {
        setSelectedSquare(null);
        return;
      }

      if (square && square.color === selectedPiece?.color) {
        setSelectedSquare({ row, col });
        return;
      }

      // Try to make a move
      const fromNotation = formatSquare(selectedSquare.row, selectedSquare.col);
      const toNotation = squareNotation;
      
      if (selectedPiece && selectedPiece.color === checkersState.currentPlayer) {
        onMove(fromNotation, toNotation, checkersState.currentPlayer);
        setSelectedSquare(null);
      }
    } else {
      if (square && square.color === checkersState.currentPlayer) {
        setSelectedSquare({ row, col });
      }
    }
  };

  const getSquareColor = (row: number, col: number): string => {
    const isLight = (row + col) % 2 === 0;
    return isLight ? 'bg-amber-100 dark:bg-amber-900' : 'bg-amber-800 dark:bg-amber-950';
  };

  const isSelected = (row: number, col: number): boolean => {
    return selectedSquare?.row === row && selectedSquare?.col === col;
  };

  const isLastMoveSquare = (row: number, col: number): boolean => {
    if (!lastMove) return false;
    const from = parseSquare(lastMove.from);
    const to = parseSquare(lastMove.to);
    return (from && from.row === row && from.col === col) || 
           (to && to.row === row && to.col === col);
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Checkers</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {checkersState.winner ? (
            <p className="text-2xl font-semibold mb-2">
              {checkersState.winner === 'white' ? (
                <span className="text-gray-800 dark:text-gray-200">🎉 White wins!</span>
              ) : (
                <span className="text-gray-800 dark:text-gray-200">🎉 Black wins!</span>
              )}
            </p>
          ) : (
            <p className="text-xl mb-2">
              Current Player: <span className="font-bold text-2xl capitalize">{checkersState.currentPlayer}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{checkersState.moveCount}</span></p>
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={checkersState.moveCount === 0 || checkersState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${checkersState.moveCount === 0 || checkersState.gameOver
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
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-lg">
          <div className="grid gap-0" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE + 1}, minmax(0, 1fr))` }}>
            <div></div>
            {Array.from({ length: BOARD_SIZE }, (_, i) => (
              <div key={`col-${i}`} className="text-center text-sm font-semibold text-gray-600 dark:text-gray-400 h-8 flex items-center justify-center">
                {String.fromCharCode(65 + i)}
              </div>
            ))}

            {checkersState.board.map((row, rowIndex) => (
              <div key={`row-${rowIndex}`} className="contents">
                <div className="text-sm font-semibold text-gray-600 dark:text-gray-400 w-8 flex items-center justify-center">
                  {BOARD_SIZE - rowIndex}
                </div>
                {row.map((piece, colIndex) => {
                  const isSelectedSquare = isSelected(rowIndex, colIndex);
                  const isLastMove = isLastMoveSquare(rowIndex, colIndex);
                  const squareColor = getSquareColor(rowIndex, colIndex);
                  
                  return (
                    <button
                      key={`square-${rowIndex}-${colIndex}`}
                      onClick={() => handleSquareClick(rowIndex, colIndex)}
                      disabled={checkersState.gameOver}
                      className={`
                        w-16 h-16 border-2 rounded-lg
                        flex items-center justify-center
                        text-2xl
                        transition-all duration-200
                        ${squareColor}
                        ${isSelectedSquare 
                          ? 'ring-4 ring-blue-500 dark:ring-blue-400 border-blue-600' 
                          : isLastMove
                          ? 'ring-2 ring-yellow-400 dark:ring-yellow-500'
                          : 'border-transparent'
                        }
                        ${checkersState.gameOver ? 'cursor-not-allowed' : 'cursor-pointer hover:ring-2 hover:ring-gray-400'}
                      `}
                      title={formatSquare(rowIndex, colIndex)}
                    >
                      {piece && (
                        <span className={piece.type === 'king' ? 'text-xs absolute top-1 right-1' : ''}>
                          {piece.color === 'white' ? '⚪' : '⚫'}
                          {piece.type === 'king' && 'K'}
                        </span>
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

