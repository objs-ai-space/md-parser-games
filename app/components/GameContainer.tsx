'use client';

import { useState, useCallback, useEffect } from 'react';
import MarkdownEditor from './MarkdownEditor';
import GameSidebar from './GameSidebar';
import { getGame, getAllGames } from '../games/registry';
import { parseMovesFromMarkdown as parseGomokuMoves } from '../games/gomoku/gomoku-md';
import { parseMovesFromMarkdown as parseChessMoves } from '../games/chess/chess-md';
import { parseMovesFromMarkdown as parseBlackjackMoves, createDeck, calculateHandScore, formatCard, createDeckFromSeed } from '../games/blackjack/blackjack-md';
import { parseMovesFromMarkdown as parseTicTacToeMoves } from '../games/tictactoe/tictactoe-md';
import { parseMovesFromMarkdown as parseCheckersMoves } from '../games/checkers/checkers-md';
import { parseMovesFromMarkdown as parseReversiMoves } from '../games/reversi/reversi-md';
import { parseMovesFromMarkdown as parseBattleshipMoves } from '../games/battleship/battleship-md';
import { parseMovesFromMarkdown as parseSudokuMoves } from '../games/sudoku/sudoku-md';
import { parseMovesFromMarkdown as parseWordleMoves } from '../games/wordle/wordle-md';
import { parseMovesFromMarkdown as parseMancalaMoves } from '../games/mancala/mancala-md';
import { parseMovesFromMarkdown as parseGoMoves } from '../games/go/go-md';
import { parseMovesFromMarkdown as parseMastermindMoves } from '../games/mastermind/mastermind-md';
import { PITS_PER_PLAYER } from '../games/mancala/mancala-types';
import type { GomokuMove } from '../games/gomoku/gomoku-types';
import type { ChessMove, Color } from '../games/chess/chess-types';
import type { BlackjackMove, BlackjackGameState } from '../games/blackjack/blackjack-types';
import type { GameState } from '../games/types';
import { downloadAllGamesJSON } from '../utils/exportGames';

const DEFAULT_GAME = 'chess'; // Default game on first load

export default function GameContainer() {
  // Use DEFAULT_GAME directly to ensure consistent server/client rendering
  const [currentGameName, setCurrentGameName] = useState(DEFAULT_GAME);
  
  // Track markdown content for all games
  const [allGameMarkdowns, setAllGameMarkdowns] = useState<Record<string, string>>(() => {
    const games = getAllGames();
    const markdowns: Record<string, string> = {};
    games.forEach(game => {
      markdowns[game.name] = game.initialMarkdown;
    });
    return markdowns;
  });
  
  const gameConfig = getGame(currentGameName);
  
  // Initialize state with a safe default - use DEFAULT_GAME's config
  const defaultConfig = getGame(DEFAULT_GAME);
  const [markdownContent, setMarkdownContent] = useState(() => 
    gameConfig?.initialMarkdown || defaultConfig?.initialMarkdown || ''
  );
  const [gameState, setGameState] = useState<GameState>(() => {
    const config = gameConfig || defaultConfig;
    if (!config) {
      // Return a minimal state if no config is available
      return { moveCount: 0 } as GameState;
    }
    return config.parseGameState(config.initialMarkdown);
  });
  
  if (!gameConfig) {
    return <div>Game not found: {currentGameName}</div>;
  }

  // Reset game when switching games
  const handleGameChange = useCallback((gameName: string) => {
    const newGameConfig = getGame(gameName);
    if (newGameConfig) {
      // Save current game's markdown before switching
      setAllGameMarkdowns(prev => ({
        ...prev,
        [currentGameName]: markdownContent,
      }));
      
      // Load the new game's markdown (use saved if available, otherwise initial)
      const savedMarkdown = allGameMarkdowns[gameName] || newGameConfig.initialMarkdown;
      setCurrentGameName(gameName);
      setMarkdownContent(savedMarkdown);
      setGameState(newGameConfig.parseGameState(savedMarkdown));
    }
  }, [currentGameName, markdownContent, allGameMarkdowns]);


  // Update game state when markdown changes (from external edits)
  // Skip if markdown matches the current game's initial markdown (handled by game change effect)
  useEffect(() => {
    try {
      const currentConfig = getGame(currentGameName);
      if (currentConfig && markdownContent !== currentConfig.initialMarkdown) {
        const newState = currentConfig.parseGameState(markdownContent);
        setGameState(newState);
        // Update tracked markdown for this game
        setAllGameMarkdowns(prev => ({
          ...prev,
          [currentGameName]: markdownContent,
        }));
      }
    } catch (error) {
      console.error('Error parsing markdown:', error);
    }
  }, [markdownContent, currentGameName]);
  
  // Export handler
  const handleExportAllGames = useCallback(async () => {
    try {
      const games = getAllGames();
      const gameStates: Record<string, { markdown: string; gameState?: GameState }> = {};
      
      // Collect current states for all games
      for (const game of games) {
        const markdown = allGameMarkdowns[game.name] || game.initialMarkdown;
        try {
          const state = game.parseGameState(markdown);
          gameStates[game.name] = { markdown, gameState: state };
        } catch (error) {
          console.warn(`Could not parse state for ${game.name}:`, error);
          gameStates[game.name] = { markdown };
        }
      }
      
      await downloadAllGamesJSON(gameStates, true);
    } catch (error) {
      console.error('Error exporting games:', error);
      alert('Failed to export games. Please try again.');
    }
  }, [allGameMarkdowns]);

  // Handle moves - supports multiple game types
  const handleMove = useCallback((...args: any[]) => {
    if (currentGameName === 'blackjack') {
      // Blackjack move: (action: string, player: string, card?: string)
      const [action, player, cardStr] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseBlackjackMoves(markdownContent);
      const blackjackState = gameState as any;
      
      let updatedMoves: BlackjackMove[] = [...currentMoves];
      let newCard: any = null;

      if (action === 'deal') {
        // Generate a seed for deterministic deck shuffling
        const deckSeed = `seed-${Date.now()}-${Math.random().toString(36).substring(7)}`;
        
        // Create deck from seed
        const deck = createDeckFromSeed(deckSeed);
        
        // Deal 4 cards: player, dealer, player, dealer
        const card1 = formatCard(deck[0]);
        const card2 = formatCard(deck[1]);
        const card3 = formatCard(deck[2]);
        const card4 = formatCard(deck[3]);
        
        const dealMove: BlackjackMove = {
          number: currentMoves.length + 1,
          action: 'deal',
          player: 'player',
          timestamp,
        };
        
        // Add deal move and initial card moves
        updatedMoves = [
          ...currentMoves,
          dealMove,
          {
            number: currentMoves.length + 2,
            action: 'hit',
            player: 'player',
            card: card1,
            timestamp,
          },
          {
            number: currentMoves.length + 3,
            action: 'hit',
            player: 'dealer',
            card: card2,
            timestamp,
          },
          {
            number: currentMoves.length + 4,
            action: 'hit',
            player: 'player',
            card: card3,
            timestamp,
          },
          {
            number: currentMoves.length + 5,
            action: 'hit',
            player: 'dealer',
            card: card4,
            timestamp,
          },
        ];
        
        // Update game state with seed
        const blackjackState = gameState as any;
        blackjackState.deckSeed = deckSeed;
        blackjackState.deckIndex = 4;
      } else if (action === 'hit') {
        // Get next card from deck if seed exists, otherwise use provided card
        let cardToUse = cardStr;
        const blackjackState = gameState as any;
        
        if (!cardToUse && blackjackState.deckSeed) {
          const deck = createDeckFromSeed(blackjackState.deckSeed);
          const deckIndex = blackjackState.deckIndex || 0;
          if (deckIndex < deck.length) {
            cardToUse = formatCard(deck[deckIndex]);
            blackjackState.deckIndex = deckIndex + 1;
          }
        }
        
        if (cardToUse) {
          const newMove: BlackjackMove = {
            number: currentMoves.length + 1,
            action: 'hit',
            player: player || 'player',
            card: cardToUse,
            timestamp,
          };
          updatedMoves = [...currentMoves, newMove];
        }
      } else if (action === 'stand') {
        const newMove: BlackjackMove = {
          number: currentMoves.length + 1,
          action: 'stand',
          player: player || 'player',
          timestamp,
        };
        updatedMoves = [...currentMoves, newMove];
      } else if (action === 'double') {
        // Get next card from deck if seed exists, otherwise use provided card
        let cardToUse = cardStr;
        const blackjackState = gameState as any;
        
        if (!cardToUse && blackjackState.deckSeed) {
          const deck = createDeckFromSeed(blackjackState.deckSeed);
          const deckIndex = blackjackState.deckIndex || 0;
          if (deckIndex < deck.length) {
            cardToUse = formatCard(deck[deckIndex]);
            blackjackState.deckIndex = deckIndex + 1;
          }
        }
        
        if (cardToUse) {
          const newMove: BlackjackMove = {
            number: currentMoves.length + 1,
            action: 'double',
            player: player || 'player',
            card: cardToUse,
            timestamp,
          };
          updatedMoves = [...currentMoves, newMove];
        }
      }

      // Rebuild game state
      const tempState: BlackjackGameState = {
        ...blackjackState,
        moves: updatedMoves,
      };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'chess') {
      // Chess move: (fromNotation: string, toNotation: string, color: Color)
      const [fromNotation, toNotation, color] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseChessMoves(markdownContent);
      const lastMove = currentMoves.length > 0 ? currentMoves[currentMoves.length - 1] : null;
      
      let updatedMoves: ChessMove[];
      // Store move in format "from-to" for board updates, but display as "to" in notation
      const moveNotation = `${fromNotation}-${toNotation}`;
      
      if (color === 'white') {
        // Add white move
        const newMove: ChessMove = {
          number: currentMoves.length + 1,
          white: moveNotation,
          timestamp,
        };
        updatedMoves = [...currentMoves, newMove];
      } else {
        // Add black move to existing move or create new
        if (lastMove && lastMove.white && !lastMove.black) {
          const updatedLastMove = { ...lastMove, black: moveNotation };
          updatedMoves = [...currentMoves.slice(0, -1), updatedLastMove];
        } else {
          const newMove: ChessMove = {
            number: currentMoves.length + 1,
            black: moveNotation,
            timestamp,
          };
          updatedMoves = [...currentMoves, newMove];
        }
      }

      // Rebuild game state by creating a temporary markdown with updated moves
      const chessState = gameState as any;
      const tempState: ChessGameState = {
        ...chessState,
        moves: updatedMoves,
      };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'tictactoe') {
      // Tic-Tac-Toe move: (row: number, col: number, player: 'X' | 'O') - same as Gomoku
      const [row, col, player] = args;
      const colLetter = String.fromCharCode(65 + col);
      const rowNumber = row + 1;
      const moveNotation = `${colLetter}${rowNumber}`;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseTicTacToeMoves(markdownContent);
      const newMove = {
        number: currentMoves.length + 1,
        player,
        row,
        col,
        timestamp,
      };

      const updatedMoves = [...currentMoves, newMove];
      const tttState = gameState as any;
      const newBoard = tttState.board.map((r: any[]) => [...r]);
      newBoard[row][col] = player;

      const nextPlayer = player === 'X' ? 'O' : 'X';
      const winner = checkTicTacToeWinner(newBoard);
      const gameOver = winner !== null || updatedMoves.length === 9;

      const updatedGameState: GameState = {
        ...tttState,
        board: newBoard,
        moves: updatedMoves,
        currentPlayer: nextPlayer,
        winner,
        gameOver,
        moveCount: updatedMoves.length,
      };

      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'checkers') {
      // Checkers move: (fromNotation: string, toNotation: string, player: 'white' | 'black')
      const [fromNotation, toNotation, player] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseCheckersMoves(markdownContent);
      const newMove = {
        number: currentMoves.length + 1,
        player,
        from: fromNotation,
        to: toNotation,
        timestamp,
      };

      const updatedMoves = [...currentMoves, newMove];
      const tempState = { ...gameState, moves: updatedMoves };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'reversi') {
      // Reversi move: (row: number, col: number, player: 'black' | 'white')
      const [row, col, player] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseReversiMoves(markdownContent);
      const newMove = {
        number: currentMoves.length + 1,
        player,
        row,
        col,
        flipped: [],
        timestamp,
      };

      const updatedMoves = [...currentMoves, newMove];
      const tempState = { ...gameState, moves: updatedMoves };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'battleship') {
      // Battleship move: (row: number, col: number, player: 'player1' | 'player2', result: 'hit' | 'miss')
      const [row, col, player, result] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseBattleshipMoves(markdownContent);
      const battleshipState = gameState as any;
      
      // Generate seed if not exists
      if (!battleshipState.seed && currentMoves.length === 0) {
        battleshipState.seed = `seed-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      }

      const newMove = {
        number: currentMoves.length + 1,
        player,
        row,
        col,
        result,
        timestamp,
      };

      const updatedMoves = [...currentMoves, newMove];
      const tempState = { ...battleshipState, moves: updatedMoves };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'sudoku') {
      // Sudoku move: (row: number, col: number, value: number | null)
      const [row, col, value] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseSudokuMoves(markdownContent);
      const sudokuState = gameState as any;
      
      // Generate seed if not exists
      if (!sudokuState.seed && currentMoves.length === 0) {
        sudokuState.seed = `seed-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      }

      if (value !== null) {
        const newMove = {
          number: currentMoves.length + 1,
          row,
          col,
          value,
          timestamp,
        };
        const updatedMoves = [...currentMoves, newMove];
        const tempState = { ...sudokuState, moves: updatedMoves };
        const tempMarkdown = gameConfig.buildMarkdown(tempState);
        const updatedGameState = gameConfig.parseGameState(tempMarkdown);
        const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
        setMarkdownContent(updatedMarkdown);
      }
      return;
    }

    if (currentGameName === 'wordle') {
      // Wordle move: (guess: string, feedback: Feedback)
      const [guess, feedback] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseWordleMoves(markdownContent);
      const wordleState = gameState as any;
      
      // Generate seed if not exists
      if (!wordleState.seed && currentMoves.length === 0) {
        wordleState.seed = `seed-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      }

      const newMove = {
        number: currentMoves.length + 1,
        guess: guess.toUpperCase(),
        feedback,
        timestamp,
      };

      const updatedMoves = [...currentMoves, newMove];
      const tempState = { ...wordleState, guesses: updatedMoves };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'mancala') {
      // Mancala move: (pitIndex: number, player: 'player1' | 'player2')
      const [pitIndex, player] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseMancalaMoves(markdownContent);
      
      // Convert pitIndex to pit number (0-5)
      const pit = player === 'player1' 
        ? pitIndex 
        : PITS_PER_PLAYER - 1 - (pitIndex - PITS_PER_PLAYER);

      const newMove = {
        number: currentMoves.length + 1,
        player,
        pit,
        timestamp,
      };

      const updatedMoves = [...currentMoves, newMove];
      const tempState = { ...gameState, moves: updatedMoves };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'go') {
      // Go move: (row: number, col: number, player: 'black' | 'white')
      const [row, col, player] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseGoMoves(markdownContent);
      const newMove = {
        number: currentMoves.length + 1,
        player,
        row,
        col,
        captured: 0,
        timestamp,
      };

      const updatedMoves = [...currentMoves, newMove];
      const tempState = { ...gameState, moves: updatedMoves };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    if (currentGameName === 'mastermind') {
      // Mastermind move: (guess: Guess, correctColors: number, correctPosition: number)
      const [guess, correctColors, correctPosition] = args;
      const timestamp = new Date().toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const currentMoves = parseMastermindMoves(markdownContent);
      const mastermindState = gameState as any;
      
      // Generate seed if not exists
      if (!mastermindState.seed && currentMoves.length === 0) {
        mastermindState.seed = `seed-${Date.now()}-${Math.random().toString(36).substring(7)}`;
      }

      const newMove = {
        number: currentMoves.length + 1,
        guess,
        correctColors,
        correctPosition,
        timestamp,
      };

      const updatedMoves = [...currentMoves, newMove];
      const tempState = { ...mastermindState, moves: updatedMoves };
      const tempMarkdown = gameConfig.buildMarkdown(tempState);
      const updatedGameState = gameConfig.parseGameState(tempMarkdown);
      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    // Gomoku move: (row: number, col: number, player: 'X' | 'O')
    const [row, col, player] = args;
    const colLetter = String.fromCharCode(65 + col);
    const rowNumber = row + 1;
    const moveNotation = `${colLetter}${rowNumber}`;
    const timestamp = new Date().toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    // Get current moves and add new one
    const currentMoves = parseGomokuMoves(markdownContent);
    const newMove: GomokuMove = {
      number: currentMoves.length + 1,
      player,
      row,
      col,
      notation: moveNotation,
      timestamp,
    };

    const updatedMoves = [...currentMoves, newMove];
    
    // Build new board state
    const gomokuState = gameState as any;
    const newBoard = gomokuState.board.map((r: any[]) => [...r]);
    newBoard[row][col] = player;

    // Determine next player and check for winner
    const nextPlayer = player === 'X' ? 'O' : 'X';
    const winner = checkWinner(newBoard);
    const gameOver = winner !== null || updatedMoves.length === 64;

    // Create updated game state
    const updatedGameState: GameState = {
      ...gomokuState,
      board: newBoard,
      moves: updatedMoves,
      currentPlayer: nextPlayer,
      winner,
      gameOver,
      moveCount: updatedMoves.length,
    };

    // Generate updated markdown
    const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
    setMarkdownContent(updatedMarkdown);
  }, [markdownContent, gameState, gameConfig, currentGameName]);

  const handleReset = useCallback(() => {
    const currentConfig = getGame(currentGameName);
    if (currentConfig) {
      setMarkdownContent(currentConfig.initialMarkdown);
      setGameState(currentConfig.parseGameState(currentConfig.initialMarkdown));
    }
  }, [currentGameName]);

  const handleUndo = useCallback(() => {
    if (currentGameName === 'chess') {
      const currentMoves = parseChessMoves(markdownContent);
      if (currentMoves.length === 0) return;

      const lastMove = currentMoves[currentMoves.length - 1];
      let updatedMoves: ChessMove[];
      
      // If last move has both white and black, remove black only
      if (lastMove.white && lastMove.black) {
        updatedMoves = [...currentMoves.slice(0, -1), { ...lastMove, black: undefined }];
      } else {
        // Remove entire move
        updatedMoves = currentMoves.slice(0, -1);
      }

      const updatedGameState = gameConfig.parseGameState(markdownContent);
      updatedGameState.moves = updatedMoves;
      updatedGameState.moveCount = updatedMoves.length;
      updatedGameState.currentPlayer = updatedMoves.length === 0 || 
        (updatedMoves[updatedMoves.length - 1].white && !updatedMoves[updatedMoves.length - 1].black)
        ? 'white' : 'black';

      const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
      setMarkdownContent(updatedMarkdown);
      return;
    }

    // Gomoku undo
    const currentMoves = parseGomokuMoves(markdownContent);
    if (currentMoves.length === 0) return;

    const updatedMoves = currentMoves.slice(0, -1);
    
    // Rebuild board from remaining moves
    const newBoard: ('X' | 'O' | null)[][] = Array(8).fill(null).map(() => Array(8).fill(null));
    updatedMoves.forEach(move => {
      newBoard[move.row][move.col] = move.player;
    });

    const lastPlayer = updatedMoves.length > 0 ? updatedMoves[updatedMoves.length - 1].player : null;
    const nextPlayer = lastPlayer === 'X' ? 'O' : 'X';
    const winner = checkWinner(newBoard);
    const gameOver = winner !== null || updatedMoves.length === 64;

    const gomokuState = gameState as any;
    const updatedGameState: GameState = {
      ...gomokuState,
      board: newBoard,
      moves: updatedMoves,
      currentPlayer: updatedMoves.length === 0 ? 'X' : nextPlayer,
      winner,
      gameOver,
      moveCount: updatedMoves.length,
    };

    const updatedMarkdown = gameConfig.buildMarkdown(updatedGameState);
    setMarkdownContent(updatedMarkdown);
  }, [markdownContent, gameState, gameConfig, currentGameName]);

  const GameComponent = gameConfig.GameComponent;

  return (
    <div className="flex h-screen w-full">
      {/* Sidebar - Game Selection */}
      <GameSidebar 
        currentGame={currentGameName} 
        onGameChange={handleGameChange}
        onExportAll={handleExportAllGames}
      />

      {/* Left side - Markdown Editor */}
      <div className="flex-1 border-r border-gray-300 dark:border-gray-700 flex flex-col">
        <MarkdownEditor content={markdownContent} onChange={setMarkdownContent} />
      </div>

      {/* Right side - Game */}
      <div className="flex-1 flex flex-col overflow-auto">
        <GameComponent 
          markdownContent={markdownContent} 
          onMove={handleMove}
          onReset={handleReset}
          onUndo={handleUndo}
          gameState={gameState}
        />
      </div>
    </div>
  );
}

function checkTicTacToeWinner(board: ('X' | 'O' | null)[][]): 'X' | 'O' | null {
  const WIN_LENGTH = 3;
  const BOARD_SIZE = 3;
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const player = board[row][col];
      if (!player) continue;

      // Check horizontal
      if (col <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row][col + i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check vertical
      if (row <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check diagonal (top-left to bottom-right)
      if (row <= BOARD_SIZE - WIN_LENGTH && col <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col + i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check diagonal (top-right to bottom-left)
      if (row <= BOARD_SIZE - WIN_LENGTH && col >= WIN_LENGTH - 1) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col - i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }
    }
  }
  return null;
}

function checkWinner(board: ('X' | 'O' | null)[][]): 'X' | 'O' | null {
  const WIN_LENGTH = 5;
  const BOARD_SIZE = 8;
  
  for (let row = 0; row < BOARD_SIZE; row++) {
    for (let col = 0; col < BOARD_SIZE; col++) {
      const player = board[row][col];
      if (!player) continue;

      // Check horizontal
      if (col <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row][col + i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check vertical
      if (row <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check diagonal (top-left to bottom-right)
      if (row <= BOARD_SIZE - WIN_LENGTH && col <= BOARD_SIZE - WIN_LENGTH) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col + i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }

      // Check diagonal (top-right to bottom-left)
      if (row <= BOARD_SIZE - WIN_LENGTH && col >= WIN_LENGTH - 1) {
        let count = 1;
        for (let i = 1; i < WIN_LENGTH; i++) {
          if (board[row + i][col - i] === player) count++;
          else break;
        }
        if (count === WIN_LENGTH) return player;
      }
    }
  }
  return null;
}
