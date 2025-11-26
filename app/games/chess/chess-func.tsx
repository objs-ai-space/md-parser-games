'use client';

import { useEffect, useState } from 'react';
import { parseMovesFromMarkdown } from './chess-md';
import { BOARD_SIZE, PIECE_SYMBOLS, type ChessGameState, type Square, type Color } from './chess-types';
import type { GameComponentProps } from '../types';

interface SelectedSquare {
  row: number;
  col: number;
}

export default function ChessGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const chessState = gameState as ChessGameState;
  const [selectedSquare, setSelectedSquare] = useState<SelectedSquare | null>(null);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);

  useEffect(() => {
    const moves = parseMovesFromMarkdown(markdownContent);
    if (moves.length > 0) {
      const latest = moves[moves.length - 1];
      // Extract last move squares (simplified - would need proper parsing)
      if (latest.white || latest.black) {
        setLastMove({ from: '', to: '' }); // Would parse from notation
      }
    } else {
      setLastMove(null);
    }
  }, [markdownContent]);

  const getSquareNotation = (row: number, col: number): string => {
    const colLetter = String.fromCharCode(97 + col); // a-h
    const rowNumber = BOARD_SIZE - row; // 8-1
    return `${colLetter}${rowNumber}`;
  };

  const parseSquareNotation = (notation: string): { row: number; col: number } | null => {
    if (notation.length !== 2) return null;
    const col = notation.charCodeAt(0) - 97; // a=0, h=7
    const row = BOARD_SIZE - parseInt(notation[1]); // 8=0, 1=7
    if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
      return { row, col };
    }
    return null;
  };

  const handleSquareClick = (row: number, col: number) => {
    const square = chessState.board[row][col];
    const squareNotation = getSquareNotation(row, col);

    // If a square is already selected
    if (selectedSquare) {
      const selectedPiece = chessState.board[selectedSquare.row][selectedSquare.col];
      
      // If clicking on the same square, deselect
      if (selectedSquare.row === row && selectedSquare.col === col) {
        setSelectedSquare(null);
        return;
      }

      // If clicking on own piece, select that piece instead
      if (square && square.color === selectedPiece?.color) {
        setSelectedSquare({ row, col });
        return;
      }

      // Try to make a move
      const fromNotation = getSquareNotation(selectedSquare.row, selectedSquare.col);
      const toNotation = squareNotation;
      
      // Check if it's the correct player's turn
      if (selectedPiece && selectedPiece.color === chessState.currentPlayer) {
        onMove(fromNotation, toNotation, chessState.currentPlayer);
        setSelectedSquare(null);
      }
    } else {
      // Select a piece if it's the current player's turn
      if (square && square.color === chessState.currentPlayer) {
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
    const from = parseSquareNotation(lastMove.from);
    const to = parseSquareNotation(lastMove.to);
    return (from && from.row === row && from.col === col) || 
           (to && to.row === row && to.col === col);
  };

  const getValidMoves = (row: number, col: number): string[] => {
    // Simplified - would need full chess move generation
    // For now, return empty array
    return [];
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      {/* Header with game info and controls */}
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Chess Game</h2>
        
        {/* Game Status */}
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {chessState.winner ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 {chessState.winner === 'white' ? 'White' : 'Black'} wins!
            </p>
          ) : chessState.gameOver ? (
            <p className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              🤝 Draw
            </p>
          ) : (
            <p className="text-xl mb-2">
              Current Player: <span className="font-bold text-2xl capitalize">{chessState.currentPlayer}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{chessState.moveCount}</span></p>
            {chessState.moves.length > 0 && (
              <p className="mt-1">
                Last Move: {chessState.moves[chessState.moves.length - 1].white || chessState.moves[chessState.moves.length - 1].black || '...'}
              </p>
            )}
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={chessState.moveCount === 0 || chessState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${chessState.moveCount === 0 || chessState.gameOver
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
          <div className="grid gap-0" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE + 1}, minmax(0, 1fr))` }}>
            {/* Column labels */}
            <div></div>
            {Array.from({ length: BOARD_SIZE }, (_, i) => (
              <div key={`col-label-${i}`} className="text-center text-sm font-semibold text-gray-600 dark:text-gray-400 h-8 flex items-center justify-center">
                {String.fromCharCode(97 + i)}
              </div>
            ))}

            {chessState.board.map((row, rowIndex) => (
              <div key={`row-${rowIndex}`} className="contents">
                {/* Row label */}
                <div className="text-sm font-semibold text-gray-600 dark:text-gray-400 w-8 flex items-center justify-center">
                  {BOARD_SIZE - rowIndex}
                </div>
                {row.map((square, colIndex) => {
                  const isSelectedSquare = isSelected(rowIndex, colIndex);
                  const isLastMove = isLastMoveSquare(rowIndex, colIndex);
                  const squareColor = getSquareColor(rowIndex, colIndex);
                  
                  return (
                    <button
                      key={`square-${rowIndex}-${colIndex}`}
                      onClick={() => handleSquareClick(rowIndex, colIndex)}
                      disabled={chessState.gameOver}
                      className={`
                        w-16 h-16 border-2
                        flex items-center justify-center
                        text-3xl
                        transition-all duration-200
                        ${squareColor}
                        ${isSelectedSquare 
                          ? 'ring-4 ring-blue-500 dark:ring-blue-400 border-blue-600 dark:border-blue-500' 
                          : isLastMove
                          ? 'ring-2 ring-yellow-400 dark:ring-yellow-500'
                          : 'border-transparent'
                        }
                        ${chessState.gameOver ? 'cursor-not-allowed' : 'cursor-pointer hover:ring-2 hover:ring-gray-400'}
                      `}
                      title={getSquareNotation(rowIndex, colIndex)}
                    >
                      {square ? square.symbol : ''}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Move History */}
      {chessState.moves.length > 0 && (
        <div className="mt-6 max-w-2xl mx-auto">
          <h3 className="text-lg font-semibold mb-2 text-center">Move History</h3>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow max-h-40 overflow-y-auto">
            <div className="grid grid-cols-2 gap-2 text-sm font-mono">
              {chessState.moves.map((move) => (
                <div
                  key={move.number}
                  className="px-2 py-1 rounded bg-gray-100 dark:bg-gray-700"
                >
                  <span className="font-semibold">{move.number}.</span>{' '}
                  {move.white && <span className="text-gray-900 dark:text-gray-100">{move.white}</span>}
                  {move.white && move.black && ' '}
                  {move.black && <span className="text-gray-600 dark:text-gray-400">{move.black}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 text-center">
        <p>💡 <strong>Tip:</strong> Click on a piece to select it, then click on a destination square</p>
        <p className="mt-1">Changes in the markdown editor sync in real-time!</p>
      </div>
    </div>
  );
}

