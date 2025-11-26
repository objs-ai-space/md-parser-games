export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K';

export interface Card {
  suit: Suit;
  rank: Rank;
  value: number; // For A, can be 1 or 11
}

export interface Hand {
  cards: Card[];
  score: number;
  isBusted: boolean;
  isBlackjack: boolean;
}

export type GameAction = 'deal' | 'hit' | 'stand' | 'double' | 'split';

export interface BlackjackMove {
  number: number;
  action: GameAction;
  player?: string; // 'player' or 'dealer'
  card?: string; // e.g., "A♠" or "10♥"
  timestamp?: string;
}

export interface BlackjackGameState {
  deck: Card[];
  playerHand: Hand;
  dealerHand: Hand;
  moves: BlackjackMove[];
  currentPlayer: 'player' | 'dealer' | null;
  winner: 'player' | 'dealer' | 'push' | null;
  gameOver: boolean;
  moveCount: number;
  gamePhase: 'waiting' | 'playing' | 'dealer-turn' | 'finished';
  deckSeed?: string; // Seed for deterministic deck shuffling
  deckIndex?: number; // Current position in deck
}

export const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

export const RANK_VALUES: Record<Rank, number> = {
  'A': 11, // Will be adjusted based on hand total
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  'J': 10,
  'Q': 10,
  'K': 10,
};

export function createDeck(): Card[] {
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck: Card[] = [];
  
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({
        suit,
        rank,
        value: RANK_VALUES[rank],
      });
    }
  }
  
  return shuffleDeck(deck);
}

function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Simple seed-based random number generator
class SeededRandom {
  private seed: number;

  constructor(seed: string) {
    // Convert string seed to number
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      const char = seed.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    this.seed = Math.abs(hash) || 1;
  }

  next(): number {
    // Linear congruential generator
    this.seed = (this.seed * 1664525 + 1013904223) % Math.pow(2, 32);
    return this.seed / Math.pow(2, 32);
  }
}

function shuffleDeckFromSeed(deck: Card[], seed: string): Card[] {
  const rng = new SeededRandom(seed);
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function createDeckFromSeed(seed: string): Card[] {
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const deck: Card[] = [];
  
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({
        suit,
        rank,
        value: RANK_VALUES[rank],
      });
    }
  }
  
  return shuffleDeckFromSeed(deck, seed);
}

export function calculateHandScore(cards: Card[]): { score: number; isBusted: boolean; isBlackjack: boolean } {
  let score = 0;
  let aceCount = 0;
  
  for (const card of cards) {
    if (card.rank === 'A') {
      aceCount++;
      score += 11;
    } else {
      score += card.value;
    }
  }
  
  // Adjust for aces
  while (score > 21 && aceCount > 0) {
    score -= 10;
    aceCount--;
  }
  
  const isBusted = score > 21;
  const isBlackjack = cards.length === 2 && score === 21;
  
  return { score, isBusted, isBlackjack };
}

export function formatCard(card: Card): string {
  return `${card.rank}${SUIT_SYMBOLS[card.suit]}`;
}

export function parseCard(cardStr: string): Card | null {
  // Format: "A♠" or "10♥"
  const suitMap: Record<string, Suit> = {
    '♥': 'hearts',
    '♦': 'diamonds',
    '♣': 'clubs',
    '♠': 'spades',
  };
  
  const suitSymbol = cardStr.slice(-1);
  const rank = cardStr.slice(0, -1) as Rank;
  
  if (!suitMap[suitSymbol] || !RANK_VALUES[rank]) return null;
  
  return {
    suit: suitMap[suitSymbol],
    rank,
    value: RANK_VALUES[rank],
  };
}

