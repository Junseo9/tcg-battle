// Game State Types

import { Card, CardInstance } from './card';

export type GamePhase = 
  | 'waiting'      // Waiting for opponent
  | 'mulligan'     // Initial card selection
  | 'draw'         // Draw phase
  | 'main'         // Main phase - play cards
  | 'combat'       // Combat phase - attack
  | 'end'          // End phase
  | 'game_over';   // Game finished

export interface Player {
  id: string;
  name: string;
  health: number;
  maxHealth: number;
  mana: number;
  maxMana: number;
  deck: CardInstance[];
  hand: CardInstance[];
  field: CardInstance[]; // Max 5 creatures on field
  graveyard: CardInstance[];
  isReady: boolean;
}

export interface GameAction {
  type: 'play_card' | 'attack' | 'end_turn' | 'surrender' | 'use_effect';
  playerId: string;
  timestamp: number;
  data?: {
    cardInstanceId?: string;
    targetId?: string; // Can be player id or card instance id
    fieldPosition?: number;
  };
}

export interface GameState {
  id: string;
  player1: Player;
  player2: Player;
  currentPlayerId: string;
  phase: GamePhase;
  turn: number;
  turnStartTime: number;
  turnTimeLimit: number; // 60 seconds
  winner?: string;
  actionLog: GameAction[];
  lastAction?: GameAction;
}

export interface MatchmakingState {
  isSearching: boolean;
  playersInQueue: number;
  estimatedWaitTime: number;
}

// Initial player state factory
export const createInitialPlayer = (
  id: string, 
  name: string, 
  deck: CardInstance[]
): Player => ({
  id,
  name,
  health: 30,
  maxHealth: 30,
  mana: 1,
  maxMana: 1,
  deck: [...deck],
  hand: [],
  field: [],
  graveyard: [],
  isReady: false,
});

// Constants
export const MAX_HAND_SIZE = 10;
export const MAX_FIELD_SIZE = 5;
export const MAX_DECK_SIZE = 20;
export const MIN_DECK_SIZE = 10;
export const STARTING_HAND_SIZE = 4;
export const TURN_TIME_LIMIT = 60; // seconds
export const RECONNECT_TIME_LIMIT = 30; // seconds

// Room Types
export type RoomStatus = 'waiting' | 'ready' | 'playing' | 'finished';

export interface RoomPlayer {
  id: string;
  name: string;
  isReady: boolean;
  deckId: string | null;
}

export interface Room {
  code: string;
  hostId: string;
  host: RoomPlayer;
  guest: RoomPlayer | null;
  status: RoomStatus;
  createdAt: number;
}

// Room Events for Realtime
export type RoomEventType = 
  | 'player_joined'
  | 'player_left'
  | 'player_ready'
  | 'game_start'
  | 'game_action'
  | 'game_state';

export interface RoomEvent {
  type: RoomEventType;
  playerId: string;
  data?: unknown;
}
