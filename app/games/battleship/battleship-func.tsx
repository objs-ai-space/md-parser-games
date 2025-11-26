'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown } from './battleship-md';
import { BOARD_SIZE, formatCoordinate, type BattleshipGameState } from './battleship-types';
import type { GameComponentProps } from '../types';

export default function BattleshipGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const battleshipState = gameState as BattleshipGameState;
  const [lastMove, setLastMove] = useState<{ row: number; col: number } | null>(null);

  const moves = parseMovesFromMarkdown(markdownContent);
  if (moves.length > 0) {
    const latest = moves[moves.length - 1];
    if (!lastMove || lastMove.row !== latest.row || lastMove.col !== latest.col) {
      setLastMove({ row: latest.row, col: latest.col });
    }
  }

  const handleSquareClick = (row: number, col: number, board: 'player1' | 'player2') => {
    if (battleshipState.gameOver || battleshipState.phase === 'placement') return;
    
    // Can only click on opponent's board
    if (battleshipState.currentPlayer === 'player1' && board !== 'player2') return;
    if (battleshipState.currentPlayer === 'player2' && board !== 'player1') return;
    
    const targetBoard = board === 'player1' ? battleshipState.player1Board : battleshipState.player2Board;
    if (targetBoard[row][col] !== 'empty' && targetBoard[row][col] !== 'ship') return;
    
    const result = targetBoard[row][col] === 'ship' ? 'hit' : 'miss';
    onMove(row, col, battleshipState.currentPlayer, result);
  };

  const isLastMove = (row: number, col: number) => {
    return lastMove && lastMove.row === row && lastMove.col === col;
  };

  const renderBoard = (board: typeof battleshipState.player1Board, boardOwner: 'player1' | 'player2', showShips: boolean) => {
    return (
      <div className="bg-blue-100 dark:bg-blue-900 p-4 rounded-lg">
        <div className="grid gap-0" style={{ gridTemplateColumns: `repeat(${BOARD_SIZE + 1}, minmax(0, 1fr))` }}>
          <div></div>
          {Array.from({ length: BOARD_SIZE }, (_, i) => (
            <div key={`col-${i}`} className="text-center text-xs font-semibold text-gray-700 dark:text-gray-300 h-6 flex items-center justify-center">
              {String.fromCharCode(65 + i)}
            </div>
          ))}

          {board.map((row, rowIndex) => (
            <div key={`row-${rowIndex}`} className="contents">
              <div className="text-xs font-semibold text-gray-700 dark:text-gray-300 w-6 flex items-center justify-center">
                {BOARD_SIZE - rowIndex}
              </div>
              {row.map((cell, colIndex) => {
                const isLast = isLastMove(rowIndex, colIndex);
                const canClick = battleshipState.currentPlayer !== boardOwner && 
                                 battleshipState.phase === 'playing' &&
                                 (cell === 'empty' || cell === 'ship');
                
                return (
                  <button
                    key={`cell-${rowIndex}-${colIndex}`}
                    onClick={() => handleSquareClick(rowIndex, colIndex, boardOwner)}
                    disabled={!canClick || battleshipState.gameOver}
                    className={`
                      w-8 h-8 border border-blue-300 dark:border-blue-700
                      flex items-center justify-center
                      text-sm
                      transition-all
                      ${cell === 'hit' 
                        ? 'bg-red-500 dark:bg-red-700 text-white' 
                        : cell === 'miss'
                        ? 'bg-gray-300 dark:bg-gray-600'
                        : cell === 'ship' && showShips
                        ? 'bg-blue-500 dark:bg-blue-700'
                        : 'bg-blue-200 dark:bg-blue-800'
                      }
                      ${isLast ? 'ring-2 ring-yellow-400' : ''}
                      ${canClick ? 'cursor-pointer hover:bg-blue-300' : 'cursor-not-allowed'}
                    `}
                    title={formatCoordinate(rowIndex, colIndex)}
                  >
                    {cell === 'hit' && '💥'}
                    {cell === 'miss' && '⭕'}
                    {cell === 'ship' && showShips && '🚢'}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Battleship</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {battleshipState.winner ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 {battleshipState.winner === 'player1' ? 'Player 1' : 'Player 2'} wins!
            </p>
          ) : (
            <p className="text-xl mb-2">
              {battleshipState.phase === 'placement' ? (
                <span>⏳ Placement Phase</span>
              ) : (
                <span>
                  Current Player: <span className="font-bold text-2xl">Player {battleshipState.currentPlayer === 'player1' ? '1' : '2'}</span>
                </span>
              )}
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{battleshipState.moveCount}</span></p>
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={battleshipState.moveCount === 0 || battleshipState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${battleshipState.moveCount === 0 || battleshipState.gameOver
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-6xl mx-auto">
        <div>
          <h3 className="text-lg font-semibold mb-2 text-center">Player 1 Board</h3>
          {renderBoard(battleshipState.player1Board, 'player1', true)}
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2 text-center">Player 2 Board</h3>
          {renderBoard(battleshipState.player2Board, 'player2', battleshipState.phase === 'playing')}
        </div>
      </div>
    </div>
  );
}

