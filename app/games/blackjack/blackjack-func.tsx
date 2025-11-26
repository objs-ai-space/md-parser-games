'use client';

import { useState } from 'react';
import { parseMovesFromMarkdown } from './blackjack-md';
import { formatCard, SUIT_SYMBOLS, type BlackjackGameState } from './blackjack-types';
import type { GameComponentProps } from '../types';

export default function BlackjackGame({ 
  markdownContent, 
  onMove, 
  onReset,
  onUndo,
  gameState 
}: GameComponentProps) {
  const blackjackState = gameState as BlackjackGameState;
  const [selectedAction, setSelectedAction] = useState<string | null>(null);

  const handleAction = async (action: string) => {
    if (blackjackState.gameOver && action !== 'deal') return;
    
    if (action === 'deal') {
      onMove('deal', 'player');
    } else if (action === 'hit') {
      // Get next card from deck using seed
      if (blackjackState.deckSeed) {
        const { createDeckFromSeed, formatCard } = await import('./blackjack-md');
        const deck = createDeckFromSeed(blackjackState.deckSeed);
        const deckIndex = blackjackState.deckIndex || 0;
        if (deckIndex < deck.length) {
          const card = formatCard(deck[deckIndex]);
          onMove('hit', 'player', card);
        }
      } else {
        // Fallback: generate random card
        const suits: Array<'hearts' | 'diamonds' | 'clubs' | 'spades'> = ['hearts', 'diamonds', 'clubs', 'spades'];
        const ranks: Array<'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'> = 
          ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        const suit = suits[Math.floor(Math.random() * suits.length)];
        const rank = ranks[Math.floor(Math.random() * ranks.length)];
        const suitSymbols: Record<string, string> = {
          hearts: '♥',
          diamonds: '♦',
          clubs: '♣',
          spades: '♠',
        };
        const card = `${rank}${suitSymbols[suit]}`;
        onMove('hit', 'player', card);
      }
    } else if (action === 'stand') {
      onMove('stand', 'player');
    } else if (action === 'double') {
      // Get next card from deck using seed
      if (blackjackState.deckSeed) {
        const { createDeckFromSeed, formatCard } = await import('./blackjack-md');
        const deck = createDeckFromSeed(blackjackState.deckSeed);
        const deckIndex = blackjackState.deckIndex || 0;
        if (deckIndex < deck.length) {
          const card = formatCard(deck[deckIndex]);
          onMove('double', 'player', card);
        }
      } else {
        // Fallback: generate random card
        const suits: Array<'hearts' | 'diamonds' | 'clubs' | 'spades'> = ['hearts', 'diamonds', 'clubs', 'spades'];
        const ranks: Array<'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'> = 
          ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        const suit = suits[Math.floor(Math.random() * suits.length)];
        const rank = ranks[Math.floor(Math.random() * ranks.length)];
        const suitSymbols: Record<string, string> = {
          hearts: '♥',
          diamonds: '♦',
          clubs: '♣',
          spades: '♠',
        };
        const card = `${rank}${suitSymbols[suit]}`;
        onMove('double', 'player', card);
      }
    }
    setSelectedAction(null);
  };

  const getCardColor = (suit: string) => {
    return suit === '♥' || suit === '♦' ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-gray-100';
  };

  return (
    <div className="h-full flex flex-col p-6 bg-gray-50 dark:bg-gray-900 overflow-auto">
      {/* Header */}
      <div className="mb-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Blackjack</h2>
        
        {/* Game Status */}
        <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
          {blackjackState.winner === 'player' ? (
            <p className="text-2xl font-semibold text-green-600 dark:text-green-400 mb-2">
              🎉 Player wins!
            </p>
          ) : blackjackState.winner === 'dealer' ? (
            <p className="text-2xl font-semibold text-red-600 dark:text-red-400 mb-2">
              💀 Dealer wins!
            </p>
          ) : blackjackState.winner === 'push' ? (
            <p className="text-2xl font-semibold text-gray-600 dark:text-gray-400 mb-2">
              🤝 Push (Tie)
            </p>
          ) : (
            <p className="text-xl mb-2">
              Phase: <span className="font-bold capitalize">{blackjackState.gamePhase.replace('-', ' ')}</span>
            </p>
          )}
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Total Moves: <span className="font-semibold">{blackjackState.moveCount}</span></p>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex gap-3 justify-center mb-4 flex-wrap">
          {!blackjackState.gameOver && blackjackState.gamePhase === 'waiting' && (
            <button
              onClick={() => handleAction('deal')}
              className="px-6 py-3 rounded-lg font-semibold bg-green-500 hover:bg-green-600 text-white transition-colors"
            >
              🎴 Deal Cards
            </button>
          )}
          
          {blackjackState.gamePhase === 'playing' && (
            <>
              <button
                onClick={() => handleAction('hit')}
                disabled={blackjackState.playerHand.isBusted}
                className={`
                  px-6 py-3 rounded-lg font-semibold transition-colors
                  ${blackjackState.playerHand.isBusted
                    ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }
                `}
              >
                ➕ Hit
              </button>
              <button
                onClick={() => handleAction('stand')}
                className="px-6 py-3 rounded-lg font-semibold bg-yellow-500 hover:bg-yellow-600 text-white transition-colors"
              >
                ✋ Stand
              </button>
              {blackjackState.playerHand.cards.length === 2 && (
                <button
                  onClick={() => handleAction('double')}
                  className="px-6 py-3 rounded-lg font-semibold bg-purple-500 hover:bg-purple-600 text-white transition-colors"
                >
                  💰 Double
                </button>
              )}
            </>
          )}
          
          <button
            onClick={onUndo}
            disabled={blackjackState.moveCount === 0}
            className={`
              px-4 py-2 rounded-lg font-semibold transition-colors
              ${blackjackState.moveCount === 0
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

      {/* Hands Display */}
      <div className="flex-1 flex flex-col gap-6 max-w-4xl mx-auto w-full">
        {/* Dealer Hand */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4">Dealer Hand</h3>
          <div className="flex flex-wrap gap-3 mb-4">
            {blackjackState.dealerHand.cards.map((card, index) => {
              const isHidden = !blackjackState.gameOver && index === 1 && blackjackState.gamePhase !== 'finished';
              const cardStr = formatCard(card);
              const suitSymbol = SUIT_SYMBOLS[card.suit];
              
              return (
                <div
                  key={index}
                  className={`
                    w-20 h-28 border-2 rounded-lg flex flex-col items-center justify-center
                    font-bold text-lg
                    ${isHidden 
                      ? 'bg-gray-800 dark:bg-gray-900 border-gray-600 text-gray-600' 
                      : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600'
                    }
                    ${getCardColor(suitSymbol)}
                  `}
                >
                  {isHidden ? (
                    <span className="text-2xl">🂠</span>
                  ) : (
                    <>
                      <div className="text-xl">{card.rank}</div>
                      <div className="text-3xl">{suitSymbol}</div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <div className="text-lg">
            <span className="font-semibold">Score: </span>
            {blackjackState.gameOver || blackjackState.gamePhase === 'finished'
              ? blackjackState.dealerHand.score
              : blackjackState.dealerHand.cards.length > 0
              ? `${blackjackState.dealerHand.cards[0].value === 11 ? 'A or 11' : blackjackState.dealerHand.cards[0].value}`
              : '0'}
            {blackjackState.dealerHand.isBusted && <span className="text-red-600 ml-2">(BUSTED)</span>}
            {blackjackState.dealerHand.isBlackjack && <span className="text-green-600 ml-2">(BLACKJACK!)</span>}
          </div>
        </div>

        {/* Player Hand */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
          <h3 className="text-xl font-bold mb-4">Player Hand</h3>
          <div className="flex flex-wrap gap-3 mb-4">
            {blackjackState.playerHand.cards.map((card, index) => {
              const cardStr = formatCard(card);
              const suitSymbol = SUIT_SYMBOLS[card.suit];
              
              return (
                <div
                  key={index}
                  className={`
                    w-20 h-28 border-2 rounded-lg flex flex-col items-center justify-center
                    font-bold text-lg bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600
                    ${getCardColor(suitSymbol)}
                  `}
                >
                  <div className="text-xl">{card.rank}</div>
                  <div className="text-3xl">{suitSymbol}</div>
                </div>
              );
            })}
          </div>
          <div className="text-lg">
            <span className="font-semibold">Score: </span>
            {blackjackState.playerHand.score}
            {blackjackState.playerHand.isBusted && <span className="text-red-600 ml-2">(BUSTED)</span>}
            {blackjackState.playerHand.isBlackjack && <span className="text-green-600 ml-2">(BLACKJACK!)</span>}
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 text-center">
        <p>💡 <strong>Tip:</strong> Changes in the markdown editor sync in real-time!</p>
        <p className="mt-1">Goal: Get as close to 21 as possible without going over</p>
      </div>
    </div>
  );
}

