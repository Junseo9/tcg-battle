'use client';

import { create } from 'zustand';
import { Room, RoomPlayer, RoomEvent, GameState, Player, STARTING_HAND_SIZE, TURN_TIME_LIMIT } from '@/types';
import { supabase } from '@/lib/supabase';
import { RealtimeChannel } from '@supabase/supabase-js';
import { v4 as uuidv4 } from 'uuid';
import { Card, CardInstance } from '@/types';

// Generate 6-character room code
const generateRoomCode = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// Convert Card to CardInstance
const cardToInstance = (card: Card): CardInstance => ({
  ...card,
  instanceId: uuidv4(),
  currentHealth: card.health,
  currentAttack: card.attack,
  hasAttacked: false,
  canAttack: false,
});

// Shuffle array
const shuffleArray = <T>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

interface RoomStore {
  myPlayerId: string;
  room: Room | null;
  channel: RealtimeChannel | null;
  gameState: GameState | null;
  error: string | null;
  
  createRoom: (playerName: string, deckId: string) => Promise<string>;
  joinRoom: (code: string, playerName: string, deckId: string) => Promise<boolean>;
  leaveRoom: () => void;
  setReady: (ready: boolean) => void;
  
  handleRoomEvent: (event: RoomEvent) => void;
  handleGameAction: (event: RoomEvent) => void;
  startGame: () => void;
  
  playCard: (cardInstanceId: string) => void;
  attackWithCard: (attackerId: string, targetId: string) => void;
  endTurn: () => void;
  
  isHost: () => boolean;
  isMyTurn: () => boolean;
  getMyPlayer: () => Player | null;
  getOpponentPlayer: () => Player | null;
  canPlayCard: (card: CardInstance) => boolean;
  canAttack: (card: CardInstance) => boolean;
}

export const useRoomStore = create<RoomStore>((set, get) => ({
  myPlayerId: typeof window !== 'undefined' ? (sessionStorage.getItem('tcg-player-id') || (() => {
    const id = uuidv4();
    sessionStorage.setItem('tcg-player-id', id);
    return id;
  })()) : uuidv4(),
  room: null,
  channel: null,
  gameState: null,
  error: null,

  createRoom: async (playerName: string, deckId: string) => {
    const { myPlayerId, channel: oldChannel } = get();
    
    // Clean up old channel
    if (oldChannel) {
      supabase.removeChannel(oldChannel);
    }
    
    const code = generateRoomCode();
    
    const host: RoomPlayer = {
      id: myPlayerId,
      name: playerName,
      isReady: false,
      deckId,
    };
    
    const room: Room = {
      code,
      hostId: myPlayerId,
      host,
      guest: null,
      status: 'waiting',
      createdAt: Date.now(),
    };
    
    // Create Supabase Realtime channel
    const channel = supabase.channel(`room-${code}`, {
      config: { broadcast: { self: true } },
    });
    
    channel
      .on('broadcast', { event: 'room_event' }, ({ payload }) => {
        get().handleRoomEvent(payload as RoomEvent);
      })
      .subscribe((status) => {
        console.log('Channel status:', status);
      });
    
    set({ room, channel, error: null });
    return code;
  },

  joinRoom: async (code: string, playerName: string, deckId: string) => {
    const { myPlayerId, channel: oldChannel } = get();
    
    // Clean up old channel
    if (oldChannel) {
      supabase.removeChannel(oldChannel);
    }
    
    const guest: RoomPlayer = {
      id: myPlayerId,
      name: playerName,
      isReady: false,
      deckId,
    };
    
    // Create Supabase Realtime channel
    const channel = supabase.channel(`room-${code}`, {
      config: { broadcast: { self: true } },
    });
    
    return new Promise<boolean>((resolve) => {
      channel
        .on('broadcast', { event: 'room_event' }, ({ payload }) => {
          get().handleRoomEvent(payload as RoomEvent);
        })
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') {
            // Send join event
            await channel.send({
              type: 'broadcast',
              event: 'room_event',
              payload: {
                type: 'player_joined',
                playerId: myPlayerId,
                data: guest,
              } as RoomEvent,
            });
            
            // Create initial room state
            const room: Room = {
              code,
              hostId: '',
              host: { id: '', name: '방장', isReady: false, deckId: null },
              guest,
              status: 'waiting',
              createdAt: Date.now(),
            };
            
            set({ room, channel, error: null });
            resolve(true);
          }
        });
      
      // Timeout
      setTimeout(() => {
        if (!get().room) {
          set({ error: '연결 시간 초과' });
          resolve(false);
        }
      }, 5000);
    });
  },

  leaveRoom: () => {
    const { channel, room, myPlayerId } = get();
    
    if (channel && room) {
      channel.send({
        type: 'broadcast',
        event: 'room_event',
        payload: {
          type: 'player_left',
          playerId: myPlayerId,
        } as RoomEvent,
      });
      
      supabase.removeChannel(channel);
    }
    
    set({ room: null, channel: null, gameState: null, error: null });
  },

  setReady: (ready: boolean) => {
    const { channel, room, myPlayerId } = get();
    if (!channel || !room) return;
    
    channel.send({
      type: 'broadcast',
      event: 'room_event',
      payload: {
        type: 'player_ready',
        playerId: myPlayerId,
        data: { ready },
      } as RoomEvent,
    });
    
    // Update local state
    const isHost = room.hostId === myPlayerId;
    const newRoom = {
      ...room,
      host: isHost ? { ...room.host, isReady: ready } : room.host,
      guest: !isHost && room.guest ? { ...room.guest, isReady: ready } : room.guest,
    };
    
    set({ room: newRoom });
  },

  handleRoomEvent: (event: RoomEvent) => {
    const { room, myPlayerId } = get();
    
    switch (event.type) {
      case 'player_joined': {
        const guest = event.data as RoomPlayer;
        if (event.playerId !== myPlayerId && room) {
          set({ room: { ...room, guest } });
        }
        break;
      }
      
      case 'player_left': {
        if (event.playerId !== myPlayerId && room) {
          if (event.playerId === room.hostId) {
            get().leaveRoom();
          } else {
            set({ room: { ...room, guest: null } });
          }
        }
        break;
      }
      
      case 'player_ready': {
        if (!room) return;
        const { ready } = event.data as { ready: boolean };
        const isEventFromHost = event.playerId === room.hostId;
        
        const newRoom = {
          ...room,
          host: isEventFromHost ? { ...room.host, isReady: ready } : room.host,
          guest: !isEventFromHost && room.guest ? { ...room.guest, isReady: ready } : room.guest,
        };
        
        set({ room: newRoom });
        
        // Host starts game when both ready
        if (newRoom.host.isReady && newRoom.guest?.isReady && myPlayerId === room.hostId) {
          setTimeout(() => get().startGame(), 500);
        }
        break;
      }
      
      case 'game_start': {
        const gameState = event.data as GameState;
        set({ 
          gameState,
          room: room ? { ...room, status: 'playing' } : null,
        });
        break;
      }
      
      case 'game_action': {
        get().handleGameAction(event);
        break;
      }
      
      case 'game_state': {
        const gameState = event.data as GameState;
        set({ gameState });
        break;
      }
    }
  },

  startGame: () => {
    const { room, channel } = get();
    if (!room || !room.guest || !channel) return;
    
    const { allCards } = require('@/data/cards');
    
    const createPlayerDeck = (): CardInstance[] => {
      const cards = shuffleArray([...allCards]).slice(0, 15);
      while (cards.length < 20) {
        cards.push(allCards[Math.floor(Math.random() * allCards.length)]);
      }
      return shuffleArray(cards.map(cardToInstance));
    };
    
    const player1Deck = createPlayerDeck();
    const player2Deck = createPlayerDeck();
    
    const player1Hand = player1Deck.splice(0, STARTING_HAND_SIZE);
    const player2Hand = player2Deck.splice(0, STARTING_HAND_SIZE);
    
    const player1: Player = {
      id: room.host.id,
      name: room.host.name,
      health: 30,
      maxHealth: 30,
      mana: 1,
      maxMana: 1,
      deck: player1Deck,
      hand: player1Hand,
      field: [],
      graveyard: [],
      isReady: true,
    };
    
    const player2: Player = {
      id: room.guest.id,
      name: room.guest.name,
      health: 30,
      maxHealth: 30,
      mana: 1,
      maxMana: 1,
      deck: player2Deck,
      hand: player2Hand,
      field: [],
      graveyard: [],
      isReady: true,
    };
    
    const firstPlayerId = Math.random() < 0.5 ? player1.id : player2.id;
    
    const gameState: GameState = {
      id: uuidv4(),
      player1,
      player2,
      currentPlayerId: firstPlayerId,
      phase: 'main',
      turn: 1,
      turnStartTime: Date.now(),
      turnTimeLimit: TURN_TIME_LIMIT * 1000,
      actionLog: [],
    };
    
    // Broadcast game start
    channel.send({
      type: 'broadcast',
      event: 'room_event',
      payload: {
        type: 'game_start',
        playerId: room.hostId,
        data: gameState,
      } as RoomEvent,
    });
  },

  handleGameAction: (event: RoomEvent) => {
    const { gameState, myPlayerId, channel, room } = get();
    if (!gameState) return;
    
    const action = event.data as { action: string; data: Record<string, string> };
    const newState = JSON.parse(JSON.stringify(gameState)) as GameState;
    
    switch (action.action) {
      case 'play_card': {
        const { cardInstanceId } = action.data;
        const player = event.playerId === newState.player1.id ? newState.player1 : newState.player2;
        const cardIndex = player.hand.findIndex(c => c.instanceId === cardInstanceId);
        
        if (cardIndex !== -1) {
          const card = player.hand[cardIndex];
          player.hand.splice(cardIndex, 1);
          player.mana -= card.cost;
          
          if (card.type === 'creature') {
            card.canAttack = false;
            card.hasAttacked = false;
            player.field.push(card);
          } else {
            player.graveyard.push(card);
          }
        }
        break;
      }
      
      case 'attack': {
        const { attackerId, targetId } = action.data;
        const attacker = event.playerId === newState.player1.id ? newState.player1 : newState.player2;
        const defender = event.playerId === newState.player1.id ? newState.player2 : newState.player1;
        
        const attackerCard = attacker.field.find(c => c.instanceId === attackerId);
        if (!attackerCard) break;
        
        attackerCard.hasAttacked = true;
        attackerCard.canAttack = false;
        
        if (targetId === defender.id) {
          defender.health -= attackerCard.currentAttack || 0;
        } else {
          const defenderCard = defender.field.find(c => c.instanceId === targetId);
          if (defenderCard) {
            defenderCard.currentHealth! -= attackerCard.currentAttack || 0;
            attackerCard.currentHealth! -= defenderCard.currentAttack || 0;
            
            if (defenderCard.currentHealth! <= 0) {
              defender.field = defender.field.filter(c => c.instanceId !== targetId);
              defender.graveyard.push(defenderCard);
            }
            if (attackerCard.currentHealth! <= 0) {
              attacker.field = attacker.field.filter(c => c.instanceId !== attackerId);
              attacker.graveyard.push(attackerCard);
            }
          }
        }
        
        if (defender.health <= 0) {
          newState.phase = 'game_over';
          newState.winner = attacker.id;
        }
        break;
      }
      
      case 'end_turn': {
        const opponent = newState.currentPlayerId === newState.player1.id ? newState.player2 : newState.player1;
        
        newState.currentPlayerId = opponent.id;
        newState.turn += 1;
        newState.turnStartTime = Date.now();
        
        if (opponent.maxMana < 10) opponent.maxMana += 1;
        opponent.mana = opponent.maxMana;
        
        if (opponent.deck.length > 0) {
          opponent.hand.push(opponent.deck.shift()!);
        }
        
        opponent.field.forEach(card => {
          card.canAttack = true;
          card.hasAttacked = false;
        });
        break;
      }
    }
    
    set({ gameState: newState });
    
    // Host broadcasts updated state
    if (myPlayerId === room?.hostId && channel) {
      channel.send({
        type: 'broadcast',
        event: 'room_event',
        payload: {
          type: 'game_state',
          playerId: myPlayerId,
          data: newState,
        } as RoomEvent,
      });
    }
  },

  playCard: (cardInstanceId: string) => {
    const { channel, myPlayerId, gameState } = get();
    if (!channel || !gameState || gameState.currentPlayerId !== myPlayerId) return;
    
    const event: RoomEvent = {
      type: 'game_action',
      playerId: myPlayerId,
      data: { action: 'play_card', data: { cardInstanceId } },
    };
    
    channel.send({
      type: 'broadcast',
      event: 'room_event',
      payload: event,
    });
    
    // Handle locally for host
    if (get().isHost()) {
      get().handleGameAction(event);
    }
  },

  attackWithCard: (attackerId: string, targetId: string) => {
    const { channel, myPlayerId, gameState } = get();
    if (!channel || !gameState || gameState.currentPlayerId !== myPlayerId) return;
    
    const event: RoomEvent = {
      type: 'game_action',
      playerId: myPlayerId,
      data: { action: 'attack', data: { attackerId, targetId } },
    };
    
    channel.send({
      type: 'broadcast',
      event: 'room_event',
      payload: event,
    });
    
    if (get().isHost()) {
      get().handleGameAction(event);
    }
  },

  endTurn: () => {
    const { channel, myPlayerId, gameState } = get();
    if (!channel || !gameState || gameState.currentPlayerId !== myPlayerId) return;
    
    const event: RoomEvent = {
      type: 'game_action',
      playerId: myPlayerId,
      data: { action: 'end_turn', data: {} },
    };
    
    channel.send({
      type: 'broadcast',
      event: 'room_event',
      payload: event,
    });
    
    if (get().isHost()) {
      get().handleGameAction(event);
    }
  },

  isHost: () => {
    const { room, myPlayerId } = get();
    return room?.hostId === myPlayerId;
  },

  isMyTurn: () => {
    const { gameState, myPlayerId } = get();
    return gameState?.currentPlayerId === myPlayerId;
  },

  getMyPlayer: () => {
    const { gameState, myPlayerId } = get();
    if (!gameState) return null;
    return gameState.player1.id === myPlayerId ? gameState.player1 : gameState.player2;
  },

  getOpponentPlayer: () => {
    const { gameState, myPlayerId } = get();
    if (!gameState) return null;
    return gameState.player1.id === myPlayerId ? gameState.player2 : gameState.player1;
  },

  canPlayCard: (card: CardInstance) => {
    const { gameState, myPlayerId } = get();
    if (!gameState || gameState.currentPlayerId !== myPlayerId) return false;
    
    const myPlayer = get().getMyPlayer();
    if (!myPlayer) return false;
    
    if (card.cost > myPlayer.mana) return false;
    if (card.type === 'creature' && myPlayer.field.length >= 5) return false;
    
    return true;
  },

  canAttack: (card: CardInstance) => {
    const { gameState, myPlayerId } = get();
    if (!gameState || gameState.currentPlayerId !== myPlayerId) return false;
    return card.canAttack === true && !card.hasAttacked;
  },
}));
