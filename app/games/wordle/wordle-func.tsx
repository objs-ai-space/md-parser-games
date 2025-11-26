'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown, generateFeedback } from './wordle-md';
import { WORD_LENGTH, MAX_ATTEMPTS, type WordleGameState, type Feedback } from './wordle-types';
import type { GameComponentProps } from '../types';

export default function WordleGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const wordleState = gameState as WordleGameState;
  const [currentGuess, setCurrentGuess] = useState<string>('');

  const handleLetterInput = (letter: string) => {
    if (currentGuess.length < WORD_LENGTH && /^[A-Za-z]$/.test(letter)) {
      setCurrentGuess(prev => (prev + letter.toUpperCase()).slice(0, WORD_LENGTH));
    }
  };

  const handleBackspace = () => {
    setCurrentGuess(prev => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (currentGuess.length === WORD_LENGTH && !wordleState.gameOver) {
      const feedback = generateFeedback(currentGuess, wordleState.targetWord);
      onMove(currentGuess, feedback);
      setCurrentGuess('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (wordleState.gameOver) return;
    
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Backspace') {
      handleBackspace();
    } else if (/^[A-Za-z]$/.test(e.key)) {
      handleLetterInput(e.key);
    }
  };

  const getFeedbackColor = (color: string): string => {
    if (color === 'green') return 'bg-green-500';
    if (color === 'yellow') return 'bg-yellow-500';
    return 'bg-gray-500';
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Wordle</h2>
        
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {wordleState.won ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 You won! The word was {wordleState.targetWord}
            </p>
          ) : wordleState.gameOver ? (
            <p className="text-2xl font-semibold text-red-600 dark:text-red-400 mb-2">
              😞 Game Over. The word was {wordleState.targetWord}
            </p>
          ) : (
            <p className="text-xl mb-2">
              Attempts remaining: <span className="font-bold text-2xl">{MAX_ATTEMPTS - wordleState.moveCount}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{wordleState.moveCount}</span></p>
          </div>
        </div>

        <div className="flex gap-3 justify-center mb-4">
          <button
            onClick={onUndo}
            disabled={wordleState.moveCount === 0 || wordleState.gameOver}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${wordleState.moveCount === 0 || wordleState.gameOver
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
          {Array.from({ length: MAX_ATTEMPTS }, (_, attemptIndex) => {
            const guess = wordleState.guesses[attemptIndex];
            const isCurrent = attemptIndex === wordleState.guesses.length && !wordleState.gameOver;
            
            return (
              <div key={attemptIndex} className="flex gap-2">
                {Array.from({ length: WORD_LENGTH }, (_, letterIndex) => {
                  const letter = guess?.guess[letterIndex] || (isCurrent ? currentGuess[letterIndex] : '');
                  const feedback = guess?.feedback[letterIndex] || 'gray';
                  
                  return (
                    <div
                      key={letterIndex}
                      className={`
                        w-16 h-16 border-2 border-gray-300 dark:border-gray-600
                        flex items-center justify-center
                        text-2xl font-bold uppercase
                        ${guess ? getFeedbackColor(feedback) + ' text-white' : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200'}
                        ${isCurrent && letter ? 'ring-2 ring-blue-500' : ''}
                      `}
                    >
                      {letter}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {!wordleState.gameOver && (
          <div 
            className="mt-4"
            onKeyDown={handleKeyPress}
            tabIndex={0}
          >
            <div className="flex gap-2 mb-4">
              {currentGuess.split('').map((letter, index) => (
                <div
                  key={index}
                  className="w-12 h-12 border-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 flex items-center justify-center text-xl font-bold uppercase"
                >
                  {letter}
                </div>
              ))}
              {Array.from({ length: WORD_LENGTH - currentGuess.length }, (_, i) => (
                <div
                  key={`empty-${i}`}
                  className="w-12 h-12 border-2 border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700"
                />
              ))}
            </div>
            
            <div className="flex gap-2 justify-center">
              <button
                onClick={handleSubmit}
                disabled={currentGuess.length !== WORD_LENGTH}
                className={`
                  px-6 py-2 rounded-lg font-semibold transition-colors
                  ${currentGuess.length === WORD_LENGTH
                    ? 'bg-green-500 hover:bg-green-600 text-white'
                    : 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                Submit
              </button>
              <button
                onClick={handleBackspace}
                className="px-6 py-2 rounded-lg font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                ⌫
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

