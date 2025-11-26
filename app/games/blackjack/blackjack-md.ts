import {
  createDeck,
  createDeckFromSeed,
  calculateHandScore,
  formatCard,
  parseCard,
  type Card,
  type Hand,
  type BlackjackMove,
  type BlackjackGameState,
  type GameAction,
} from './blackjack-types';

// Re-export functions needed by other modules
export { createDeck, createDeckFromSeed, calculateHandScore, formatCard };

export const INITIAL_MARKDOWN = `# Blackjack Game

## Game Status

**Status:** ⏳ Waiting to start

**Total Moves:** 0

## Game State

- Deck Seed: (will be generated on deal)
- Deck Index: 0

## Hands

### Player Hand
- Cards: None
- Score: 0

### Dealer Hand
- Cards: None (hidden)
- Score: 0

## Moves

No moves yet.

---

### How to Play

- Click "Deal" to start a new game
- Click "Hit" to get another card
- Click "Stand" to end your turn
- Click "Double" to double your bet and get one more card
- Goal: Get as close to 21 as possible without going over
- Blackjack (A + 10-value card) beats 21
`;

export function parseMovesFromMarkdown(markdown: string): BlackjackMove[] {
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const moves: BlackjackMove[] = [];

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    // Parse format: "1. deal" or "2. hit @ timestamp" or "3. player: hit A♠"
    const moveMatch = line.match(/^(\d+)\.\s*(?:(\w+):\s*)?(\w+)(?:\s+([^\s@]+))?(?:\s*@\s*(.+))?$/i);
    if (moveMatch) {
      const number = parseInt(moveMatch[1]);
      const player = moveMatch[2]?.toLowerCase();
      const action = moveMatch[3]?.toLowerCase() as GameAction;
      const cardStr = moveMatch[4]?.trim();
      const timestamp = moveMatch[5]?.trim();

      if (action && ['deal', 'hit', 'stand', 'double', 'split'].includes(action)) {
        moves.push({
          number,
          action,
          player: player === 'player' || player === 'dealer' ? player : undefined,
          card: cardStr,
          timestamp,
        });
      }
    }
  }

  return moves.sort((a, b) => a.number - b.number);
}

export function generateGameStatus(
  gamePhase: string,
  winner: string | null,
  gameOver: boolean,
  moveCount: number
): string {
  let status = '**Status:** ';
  if (winner === 'player') {
    status += '🎉 Player wins!';
  } else if (winner === 'dealer') {
    status += '💀 Dealer wins!';
  } else if (winner === 'push') {
    status += '🤝 Push (Tie)';
  } else if (gameOver) {
    status += '⏳ Game Over';
  } else if (gamePhase === 'playing') {
    status += '⏳ Player\'s turn';
  } else if (gamePhase === 'dealer-turn') {
    status += '⏳ Dealer\'s turn';
  } else {
    status += '⏳ Waiting to start';
  }
  status += `\n\n**Total Moves:** ${moveCount}`;
  return status;
}

export function generateHandDisplay(hand: Hand, isDealer: boolean, showAll: boolean): string {
  if (hand.cards.length === 0) {
    return `- Cards: None${isDealer ? ' (hidden)' : ''}\n- Score: 0`;
  }

  const visibleCards = showAll || !isDealer 
    ? hand.cards.map(formatCard).join(', ')
    : `${formatCard(hand.cards[0])}, ??`;
  
  const score = showAll || !isDealer 
    ? hand.score 
    : hand.cards[0].value === 11 ? 'A or 11' : hand.cards[0].value;

  return `- Cards: ${visibleCards}\n- Score: ${score}${hand.isBusted ? ' (BUSTED)' : ''}${hand.isBlackjack ? ' (BLACKJACK!)' : ''}`;
}

export function generateMoveHistory(moves: BlackjackMove[]): string {
  if (moves.length === 0) {
    return 'No moves yet.';
  }

  return moves.map(move => {
    const timestamp = move.timestamp ? ` @ ${move.timestamp}` : '';
    const playerPrefix = move.player ? `${move.player}: ` : '';
    const cardSuffix = move.card ? ` ${move.card}` : '';
    return `${move.number}. ${playerPrefix}${move.action}${cardSuffix}${timestamp}`;
  }).join('\n');
}

export function buildMarkdown(
  playerHand: Hand,
  dealerHand: Hand,
  moves: BlackjackMove[],
  gamePhase: string,
  winner: string | null,
  gameOver: boolean,
  deckSeed?: string,
  deckIndex?: number
): string {
  const moveCount = moves.length;
  const status = generateGameStatus(gamePhase, winner, gameOver, moveCount);
  const playerHandDisplay = generateHandDisplay(playerHand, false, true);
  const dealerHandDisplay = generateHandDisplay(dealerHand, true, gameOver || gamePhase === 'finished');
  const moveHistory = generateMoveHistory(moves);
  const gameStateSection = deckSeed 
    ? `## Game State

- Deck Seed: ${deckSeed}
- Deck Index: ${deckIndex ?? 0}
`
    : '';

  return `# Blackjack Game

## Game Status

${status}
${gameStateSection}
## Hands

### Player Hand
${playerHandDisplay}

### Dealer Hand
${dealerHandDisplay}

## Moves

${moveHistory}

---

### How to Play

- Click "Deal" to start a new game
- Click "Hit" to get another card
- Click "Stand" to end your turn
- Click "Double" to double your bet and get one more card
- Goal: Get as close to 21 as possible without going over
- Blackjack (A + 10-value card) beats 21
`;
}

export function parseGameStateFromMarkdown(markdown: string): BlackjackGameState {
  const moves = parseMovesFromMarkdown(markdown);
  
  // Extract deck seed and index from markdown
  let deckSeed: string | undefined;
  let deckIndex = 0;
  
  const seedMatch = markdown.match(/Deck Seed:\s*([^\n]+)/);
  if (seedMatch) {
    deckSeed = seedMatch[1].trim();
  }
  
  const indexMatch = markdown.match(/Deck Index:\s*(\d+)/);
  if (indexMatch) {
    deckIndex = parseInt(indexMatch[1]);
  }
  
  // Create deck from seed if available, otherwise use random
  const deck = deckSeed ? createDeckFromSeed(deckSeed) : createDeck();
  
  let playerHand: Hand = { cards: [], score: 0, isBusted: false, isBlackjack: false };
  let dealerHand: Hand = { cards: [], score: 0, isBusted: false, isBlackjack: false };
  let gamePhase: 'waiting' | 'playing' | 'dealer-turn' | 'finished' = 'waiting';
  let currentPlayer: 'player' | 'dealer' | null = null;
  let winner: 'player' | 'dealer' | 'push' | null = null;
  let gameOver = false;
  let currentDeckIndex = deckIndex;

  // Track if we're in initial deal phase
  let initialDealCards: Array<{card: any, player: string}> = [];
  let dealMoveFound = false;

  // Replay moves to reconstruct game state
  for (let i = 0; i < moves.length; i++) {
    const move = moves[i];
    
    if (move.action === 'deal') {
      // Reset hands
      playerHand = { cards: [], score: 0, isBusted: false, isBlackjack: false };
      dealerHand = { cards: [], score: 0, isBusted: false, isBlackjack: false };
      dealMoveFound = true;
      initialDealCards = [];
      
      // Look ahead for initial deal cards (next 4 hit moves)
      for (let j = i + 1; j < Math.min(i + 5, moves.length); j++) {
        const nextMove = moves[j];
        if (nextMove.action === 'hit' && nextMove.card && nextMove.player) {
          const card = parseCard(nextMove.card);
          if (card) {
            initialDealCards.push({ card, player: nextMove.player });
          }
        }
      }
      
      // Apply initial cards: player, dealer, player, dealer
      if (initialDealCards.length >= 4) {
        playerHand.cards.push(initialDealCards[0].card);
        dealerHand.cards.push(initialDealCards[1].card);
        playerHand.cards.push(initialDealCards[2].card);
        dealerHand.cards.push(initialDealCards[3].card);
        
        playerHand = { ...playerHand, ...calculateHandScore(playerHand.cards) };
        dealerHand = { ...dealerHand, ...calculateHandScore(dealerHand.cards) };
        
        currentDeckIndex += 4; // Track that we've used 4 cards
        gamePhase = 'playing';
        currentPlayer = 'player';
      } else if (deckSeed && currentDeckIndex < deck.length) {
        // If we have a seed but no initial cards in moves, deal from deck
        playerHand.cards.push(deck[currentDeckIndex++]);
        dealerHand.cards.push(deck[currentDeckIndex++]);
        playerHand.cards.push(deck[currentDeckIndex++]);
        dealerHand.cards.push(deck[currentDeckIndex++]);
        
        playerHand = { ...playerHand, ...calculateHandScore(playerHand.cards) };
        dealerHand = { ...dealerHand, ...calculateHandScore(dealerHand.cards) };
        
        gamePhase = 'playing';
        currentPlayer = 'player';
      } else {
        gamePhase = 'waiting';
      }
    } else if (move.action === 'hit' && move.card) {
      // Skip initial deal cards (already processed)
      if (dealMoveFound && initialDealCards.length > 0) {
        const isInitialCard = initialDealCards.some(ic => 
          formatCard(ic.card) === move.card
        );
        if (isInitialCard) {
          continue; // Skip this move, already processed
        }
      }
      
      const card = parseCard(move.card);
      if (card && move.player === 'player' && gamePhase === 'playing') {
        playerHand.cards.push(card);
        playerHand = { ...playerHand, ...calculateHandScore(playerHand.cards) };
        currentDeckIndex++; // Track card usage
        
        if (playerHand.isBusted) {
          gamePhase = 'finished';
          gameOver = true;
          winner = 'dealer';
          currentPlayer = null;
        }
      } else if (card && move.player === 'dealer' && gamePhase === 'dealer-turn') {
        dealerHand.cards.push(card);
        dealerHand = { ...dealerHand, ...calculateHandScore(dealerHand.cards) };
        currentDeckIndex++; // Track card usage
        
        if (dealerHand.isBusted || dealerHand.score >= 17) {
          gamePhase = 'finished';
          gameOver = true;
          // Determine winner
          if (dealerHand.isBusted) {
            winner = 'player';
          } else if (playerHand.score > dealerHand.score) {
            winner = 'player';
          } else if (dealerHand.score > playerHand.score) {
            winner = 'dealer';
          } else {
            winner = 'push';
          }
          currentPlayer = null;
        }
      }
    } else if (move.action === 'stand') {
      if (gamePhase === 'playing') {
        gamePhase = 'dealer-turn';
        currentPlayer = 'dealer';
        
        // Dealer must hit until 17 or bust - use remaining moves with dealer cards
        // For now, we'll determine winner based on current scores
        gamePhase = 'finished';
        gameOver = true;
        if (dealerHand.isBusted) {
          winner = 'player';
        } else if (playerHand.isBlackjack && !dealerHand.isBlackjack) {
          winner = 'player';
        } else if (dealerHand.isBlackjack && !playerHand.isBlackjack) {
          winner = 'dealer';
        } else if (playerHand.score > dealerHand.score) {
          winner = 'player';
        } else if (dealerHand.score > playerHand.score) {
          winner = 'dealer';
        } else {
          winner = 'push';
        }
        currentPlayer = null;
      }
    } else if (move.action === 'double' && move.card) {
      const card = parseCard(move.card);
      if (card && move.player === 'player' && gamePhase === 'playing') {
        playerHand.cards.push(card);
        playerHand = { ...playerHand, ...calculateHandScore(playerHand.cards) };
        
        // After double, dealer plays
        gamePhase = 'dealer-turn';
        currentPlayer = 'dealer';
        
        gamePhase = 'finished';
        gameOver = true;
        if (playerHand.isBusted) {
          winner = 'dealer';
        } else if (dealerHand.isBusted) {
          winner = 'player';
        } else if (playerHand.score > dealerHand.score) {
          winner = 'player';
        } else if (dealerHand.score > playerHand.score) {
          winner = 'dealer';
        } else {
          winner = 'push';
        }
        currentPlayer = null;
      }
    }
  }
  
  // If we have a deal move but no cards yet, generate initial cards from subsequent hit moves
  const dealMoveIndex = moves.findIndex(m => m.action === 'deal');
  if (dealMoveIndex >= 0 && playerHand.cards.length === 0) {
    // Look for the first few hit moves after deal to get initial cards
    const initialMoves = moves.slice(dealMoveIndex + 1).filter(m => m.action === 'hit' && m.card);
    if (initialMoves.length >= 4) {
      const card1 = parseCard(initialMoves[0].card!);
      const card2 = parseCard(initialMoves[1].card!);
      const card3 = parseCard(initialMoves[2].card!);
      const card4 = parseCard(initialMoves[3].card!);
      if (card1 && card2 && card3 && card4) {
        playerHand.cards = [card1, card2];
        dealerHand.cards = [card3, card4];
        playerHand = { ...playerHand, ...calculateHandScore(playerHand.cards) };
        dealerHand = { ...dealerHand, ...calculateHandScore(dealerHand.cards) };
        gamePhase = 'playing';
        currentPlayer = 'player';
      }
    }
  }

  return {
    deck: deck.slice(deckIndex),
    playerHand,
    dealerHand,
    moves,
    currentPlayer,
    winner,
    gameOver,
    moveCount: moves.length,
    gamePhase,
  };
}

