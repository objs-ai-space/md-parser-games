'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown, calculateFeedback } from './mastermind-md';
import { CODE_LENGTH, COLORS, type MastermindGameState, type Guess, type Color } from './mastermind-types';
import type { GameComponentProps } from '../types';

export default function MastermindGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const mastermindState = gameState as MastermindGameState;
  const [currentGuess, setCurrentGuess] = useState<Guess>([]);

  const handleColorClick = (color: Color) => {
    if (currentGuess.length < CODE_LENGTH && !mastermindState.gameOver) {
      setCurrentGuess([...currentGuess, color]);
    }
  };

  const handleRemove = () => {
    setCurrentGuess(currentGuess.slice(0, -1));
  };

  const handleSubmit = () => {
    if (currentGuess.length === CODE_LENGTH && !mastermindState.gameOver) {
      const feedback = calculateFeedback(currentGuess, mastermindState.secretCode);
      onMove(currentGuess, feedback.correctColors, feedback.correctPosition);
      setCurrentGuess([]);
    }
  };

  const getColorClass = (color: Color): string => {
    const colors: Record<Color, string> = {
      R: 'bg-red-500 hover:bg-red-600',
      G: 'bg-green-500 hover:bg-green-600',
      B: 'bg-blue-500 hover:bg-blue-600',
      Y: 'bg-yellow-500 hover:bg-yellow-600',
      O: 'bg-orange-500 hover:bg-orange-600',
      P: 'bg-purple-500 hover:bg-purple-600',
    };
    return colors[color];
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Mastermind</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {mastermindState.won ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 You cracked the code! It was {mastermindState.secretCode.join('')}
            </p>
          ) : mastermindState.gameOver ? (
            <p className="text-2xl font-semibold text-red-600 dark:text-red-400 mb-2">
              😞 Game Over. The code was {mastermindState.secretCode.join('')}
            </p>
          ) : (
            <p className="text-xl mb-2">
              Attempts remaining: <span className="font-bold text-2xl">{mastermindState.maxAttempts - mastermindState.moveCount}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{mastermindState.moveCount}</span></p>
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={mastermindState.moveCount === 0 || mastermindState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${mastermindState.moveCount === 0 || mastermindState.gameOver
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

      <div className="flex flex-col items-center gap-4">
        <div className="flex flex-col gap-2">
          {mastermindState.moves.map((move, index) => (
            <div key={index} className="flex items-center gap-4">
              <div className="flex gap-2">
                {move.guess.map((color, i) => (
                  <div
                    key={i}
                    className={`w-12 h-12 rounded-lg ${getColorClass(color)} text-white flex items-center justify-center font-bold text-xl`}
                  >
                    {color}
                  </div>
                ))}
              </div>
              <div className="text-sm">
                {move.correctColors} correct, {move.correctPosition} position
              </div>
            </div>
          ))}
          
          {!mastermindState.gameOver && (
            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                {Array.from({ length: CODE_LENGTH }, (_, i) => (
                  <div
                    key={i}
                    className={`w-12 h-12 rounded-lg border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center font-bold text-xl ${
                      currentGuess[i] ? getColorClass(currentGuess[i]) + ' text-white' : 'bg-gray-100 dark:bg-gray-700'
                    }`}
                  >
                    {currentGuess[i] || ''}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {!mastermindState.gameOver && (
          <div className="mt-4">
            <div className="flex gap-2 mb-4">
              {COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => handleColorClick(color)}
                  disabled={currentGuess.length >= CODE_LENGTH}
                  className={`w-12 h-12 rounded-lg ${getColorClass(color)} text-white font-bold text-xl transition-opacity ${
                    currentGuess.length >= CODE_LENGTH ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
            <div className="flex gap-2 justify-center">
              <button
                onClick={handleSubmit}
                disabled={currentGuess.length !== CODE_LENGTH}
                className={`
                  px-6 py-2 rounded-lg font-semibold transition-colors
                  ${currentGuess.length === CODE_LENGTH
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                Submit
              </button>
              <button
                onClick={handleRemove}
                className="px-6 py-2 rounded-lg font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                Remove
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

