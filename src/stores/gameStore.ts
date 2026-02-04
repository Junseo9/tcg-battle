'use client';

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { 
  Card, 
  CardInstance, 
  GameState, 
  Player, 
  GamePhase,
  GameAction,
  createInitialPlayer,
  MAX_HAND_SIZE,
  MAX_FIELD_SIZE,
  STARTING_HAND_SIZE,
  TURN_TIME_LIMIT,
} from '@/types';

interface GameStore {
  // State
  gameState: GameState | null;
  localPlayerId: string;
  isMyTurn: boolean;
  selectedCard: CardInstance | null;
  targetMode: boolean;
  
  // Actions
  initGame: (player1Deck: Card[], player2Deck: Card[], localPlayerId: string) => void;
  startGame: () => void;
  playCard: (cardInstanceId: string, fieldPosition?: number) => boolean;
  attackWithCard: (attackerInstanceId: string, targetId: string) => boolean;
  endTurn: () => void;
  surrender: () => void;
  selectCard: (card: CardInstance | null) => void;
  setTargetMode: (mode: boolean) => void;
  applyAction: (action: GameAction) => void;
  resetGame: () => void;
  
  // Helpers
  getMyPlayer: () => Player | null;
  getOpponentPlayer: () => Player | null;
  canPlayCard: (card: CardInstance) => boolean;
  canAttack: (attacker: CardInstance) => boolean;
}

// Helper to create card instance from card
const createCardInstance = (card: Card): CardInstance => ({
  ...card,
  instanceId: uuidv4(),
  currentHealth: card.health,
  currentAttack: card.attack,
  hasAttacked: false,
  canAttack: false,
  buffs: [],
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

// Draw cards from deck to hand
const drawCards = (player: Player, count: number): Player => {
  const newPlayer = { ...player };
  const cardsToDraw = Math.min(count, player.deck.length, MAX_HAND_SIZE - player.hand.length);
  
  newPlayer.hand = [...player.hand, ...player.deck.slice(0, cardsToDraw)];
  newPlayer.deck = player.deck.slice(cardsToDraw);
  
  return newPlayer;
};

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: null,
  localPlayerId: '',
  isMyTurn: false,
  selectedCard: null,
  targetMode: false,

  initGame: (player1Deck: Card[], player2Deck: Card[], localPlayerId: string) => {
    const gameId = uuidv4();
    const player1Id = uuidv4();
    const player2Id = localPlayerId || uuidv4();
    
    // Convert decks to instances and shuffle
    const p1Deck = shuffleArray(player1Deck.map(createCardInstance));
    const p2Deck = shuffleArray(player2Deck.map(createCardInstance));
    
    const player1 = createInitialPlayer(player1Id, 'Player 1', p1Deck);
    const player2 = createInitialPlayer(player2Id, 'Player 2', p2Deck);
    
    const gameState: GameState = {
      id: gameId,
      player1,
      player2,
      currentPlayerId: player1Id,
      phase: 'waiting',
      turn: 0,
      turnStartTime: Date.now(),
      turnTimeLimit: TURN_TIME_LIMIT * 1000,
      actionLog: [],
    };
    
    set({ 
      gameState, 
      localPlayerId: player2Id,
      isMyTurn: false,
    });
  },

  startGame: () => {
    const { gameState } = get();
    if (!gameState) return;
    
    // Draw initial hands
    let player1 = drawCards(gameState.player1, STARTING_HAND_SIZE);
    let player2 = drawCards(gameState.player2, STARTING_HAND_SIZE);
    
    player1.isReady = true;
    player2.isReady = true;
    
    const updatedState: GameState = {
      ...gameState,
      player1,
      player2,
      phase: 'main',
      turn: 1,
      turnStartTime: Date.now(),
    };
    
    set({ 
      gameState: updatedState,
      isMyTurn: updatedState.currentPlayerId === get().localPlayerId,
    });
  },

  playCard: (cardInstanceId: string, fieldPosition?: number) => {
    const { gameState, localPlayerId, isMyTurn } = get();
    if (!gameState || !isMyTurn) return false;
    
    const currentPlayer = gameState.currentPlayerId === gameState.player1.id 
      ? gameState.player1 
      : gameState.player2;
    
    const cardIndex = currentPlayer.hand.findIndex(c => c.instanceId === cardInstanceId);
    if (cardIndex === -1) return false;
    
    const card = currentPlayer.hand[cardIndex];
    
    // Check mana
    if (card.cost > currentPlayer.mana) return false;
    
    // Check field space for creatures
    if (card.type === 'creature' && currentPlayer.field.length >= MAX_FIELD_SIZE) return false;
    
    // Remove card from hand
    const newHand = [...currentPlayer.hand];
    newHand.splice(cardIndex, 1);
    
    // Update mana
    const newMana = currentPlayer.mana - card.cost;
    
    // Add to field if creature
    let newField = [...currentPlayer.field];
    if (card.type === 'creature') {
      const creatureInstance: CardInstance = {
        ...card,
        canAttack: false, // Can't attack on the turn it's played
        hasAttacked: false,
      };
      if (fieldPosition !== undefined && fieldPosition < MAX_FIELD_SIZE) {
        newField.splice(fieldPosition, 0, creatureInstance);
      } else {
        newField.push(creatureInstance);
      }
    }
    
    // Apply card effects
    let updatedState = { ...gameState };
    const isPlayer1 = gameState.currentPlayerId === gameState.player1.id;
    
    // Update current player
    if (isPlayer1) {
      updatedState.player1 = {
        ...currentPlayer,
        hand: newHand,
        mana: newMana,
        field: newField,
      };
    } else {
      updatedState.player2 = {
        ...currentPlayer,
        hand: newHand,
        mana: newMana,
        field: newField,
      };
    }
    
    // Apply effects
    updatedState = applyCardEffects(updatedState, card, isPlayer1);
    
    // Add spell to graveyard
    if (card.type === 'spell') {
      const player = isPlayer1 ? updatedState.player1 : updatedState.player2;
      player.graveyard.push(card);
    }
    
    // Log action
    const action: GameAction = {
      type: 'play_card',
      playerId: localPlayerId,
      timestamp: Date.now(),
      data: { cardInstanceId, fieldPosition },
    };
    updatedState.actionLog.push(action);
    updatedState.lastAction = action;
    
    set({ gameState: updatedState, selectedCard: null });
    return true;
  },

  attackWithCard: (attackerInstanceId: string, targetId: string) => {
    const { gameState, localPlayerId, isMyTurn } = get();
    if (!gameState || !isMyTurn) return false;
    
    const isPlayer1 = gameState.currentPlayerId === gameState.player1.id;
    const currentPlayer = isPlayer1 ? gameState.player1 : gameState.player2;
    const opponentPlayer = isPlayer1 ? gameState.player2 : gameState.player1;
    
    const attackerIndex = currentPlayer.field.findIndex(c => c.instanceId === attackerInstanceId);
    if (attackerIndex === -1) return false;
    
    const attacker = currentPlayer.field[attackerIndex];
    if (attacker.hasAttacked || !attacker.canAttack) return false;
    
    // Check for taunt
    const hasTaunt = opponentPlayer.field.some(c => 
      c.effects.some(e => e.type === 'taunt')
    );
    
    // Target is enemy hero
    if (targetId === opponentPlayer.id) {
      // Can't attack hero if there's a taunt creature
      if (hasTaunt) return false;
      
      // Deal damage to hero
      const damage = attacker.currentAttack || attacker.attack || 0;
      
      let updatedState = { ...gameState };
      if (isPlayer1) {
        updatedState.player2 = {
          ...opponentPlayer,
          health: opponentPlayer.health - damage,
        };
        updatedState.player1.field[attackerIndex] = {
          ...attacker,
          hasAttacked: true,
        };
      } else {
        updatedState.player1 = {
          ...opponentPlayer,
          health: opponentPlayer.health - damage,
        };
        updatedState.player2.field[attackerIndex] = {
          ...attacker,
          hasAttacked: true,
        };
      }
      
      // Apply lifesteal
      if (attacker.effects.some(e => e.type === 'lifesteal')) {
        const player = isPlayer1 ? updatedState.player1 : updatedState.player2;
        player.health = Math.min(player.maxHealth, player.health + damage);
      }
      
      // Check win condition
      if (updatedState.player1.health <= 0) {
        updatedState.phase = 'game_over';
        updatedState.winner = gameState.player2.id;
      } else if (updatedState.player2.health <= 0) {
        updatedState.phase = 'game_over';
        updatedState.winner = gameState.player1.id;
      }
      
      // Log action
      const action: GameAction = {
        type: 'attack',
        playerId: localPlayerId,
        timestamp: Date.now(),
        data: { cardInstanceId: attackerInstanceId, targetId },
      };
      updatedState.actionLog.push(action);
      updatedState.lastAction = action;
      
      set({ gameState: updatedState, selectedCard: null, targetMode: false });
      return true;
    }
    
    // Target is enemy creature
    const targetIndex = opponentPlayer.field.findIndex(c => c.instanceId === targetId);
    if (targetIndex === -1) return false;
    
    const target = opponentPlayer.field[targetIndex];
    
    // Check taunt - must attack taunt first
    if (hasTaunt && !target.effects.some(e => e.type === 'taunt')) {
      return false;
    }
    
    // Combat
    const attackerDamage = attacker.currentAttack || attacker.attack || 0;
    const targetDamage = target.currentAttack || target.attack || 0;
    
    const newAttackerHealth = (attacker.currentHealth || attacker.health || 0) - targetDamage;
    const newTargetHealth = (target.currentHealth || target.health || 0) - attackerDamage;
    
    let updatedState = { ...gameState };
    
    // Update attacker
    const attackerPlayer = isPlayer1 ? updatedState.player1 : updatedState.player2;
    if (newAttackerHealth <= 0) {
      attackerPlayer.field = attackerPlayer.field.filter(c => c.instanceId !== attackerInstanceId);
      attackerPlayer.graveyard.push(attacker);
    } else {
      const idx = attackerPlayer.field.findIndex(c => c.instanceId === attackerInstanceId);
      attackerPlayer.field[idx] = {
        ...attacker,
        currentHealth: newAttackerHealth,
        hasAttacked: true,
      };
    }
    
    // Update target
    const targetPlayer = isPlayer1 ? updatedState.player2 : updatedState.player1;
    if (newTargetHealth <= 0) {
      targetPlayer.field = targetPlayer.field.filter(c => c.instanceId !== targetId);
      targetPlayer.graveyard.push(target);
    } else {
      const idx = targetPlayer.field.findIndex(c => c.instanceId === targetId);
      targetPlayer.field[idx] = {
        ...target,
        currentHealth: newTargetHealth,
      };
    }
    
    // Apply lifesteal
    if (attacker.effects.some(e => e.type === 'lifesteal')) {
      const player = isPlayer1 ? updatedState.player1 : updatedState.player2;
      player.health = Math.min(player.maxHealth, player.health + attackerDamage);
    }
    
    // Log action
    const action: GameAction = {
      type: 'attack',
      playerId: localPlayerId,
      timestamp: Date.now(),
      data: { cardInstanceId: attackerInstanceId, targetId },
    };
    updatedState.actionLog.push(action);
    updatedState.lastAction = action;
    
    set({ gameState: updatedState, selectedCard: null, targetMode: false });
    return true;
  },

  endTurn: () => {
    const { gameState, localPlayerId, isMyTurn } = get();
    if (!gameState || !isMyTurn) return;
    
    const isPlayer1 = gameState.currentPlayerId === gameState.player1.id;
    const nextPlayerId = isPlayer1 ? gameState.player2.id : gameState.player1.id;
    const newTurn = isPlayer1 ? gameState.turn : gameState.turn + 1;
    
    // Get next player and increase their mana
    const nextPlayer = isPlayer1 ? gameState.player2 : gameState.player1;
    const newMaxMana = Math.min(10, newTurn);
    
    // Draw a card for next player
    const playerWithCard = drawCards(nextPlayer, 1);
    
    // Reset can attack and has attacked for next player's creatures
    playerWithCard.field = playerWithCard.field.map(c => ({
      ...c,
      canAttack: true,
      hasAttacked: false,
    }));
    
    // Restore mana
    playerWithCard.mana = newMaxMana;
    playerWithCard.maxMana = newMaxMana;
    
    const updatedState: GameState = {
      ...gameState,
      player1: isPlayer1 ? gameState.player1 : playerWithCard,
      player2: isPlayer1 ? playerWithCard : gameState.player2,
      currentPlayerId: nextPlayerId,
      turn: newTurn,
      turnStartTime: Date.now(),
      lastAction: {
        type: 'end_turn',
        playerId: localPlayerId,
        timestamp: Date.now(),
      },
    };
    
    set({ 
      gameState: updatedState,
      isMyTurn: nextPlayerId === localPlayerId,
      selectedCard: null,
      targetMode: false,
    });
  },

  surrender: () => {
    const { gameState, localPlayerId } = get();
    if (!gameState) return;
    
    const winnerId = localPlayerId === gameState.player1.id 
      ? gameState.player2.id 
      : gameState.player1.id;
    
    const updatedState: GameState = {
      ...gameState,
      phase: 'game_over',
      winner: winnerId,
      lastAction: {
        type: 'surrender',
        playerId: localPlayerId,
        timestamp: Date.now(),
      },
    };
    
    set({ gameState: updatedState });
  },

  selectCard: (card: CardInstance | null) => {
    set({ selectedCard: card });
  },

  setTargetMode: (mode: boolean) => {
    set({ targetMode: mode });
  },

  applyAction: (action: GameAction) => {
    // This is for receiving actions from opponent via realtime
    const { gameState } = get();
    if (!gameState) return;
    
    switch (action.type) {
      case 'play_card':
        // Apply opponent's card play
        break;
      case 'attack':
        // Apply opponent's attack
        break;
      case 'end_turn':
        // Handle opponent ending turn
        break;
      case 'surrender':
        // Handle opponent surrender
        break;
    }
  },

  resetGame: () => {
    set({
      gameState: null,
      localPlayerId: '',
      isMyTurn: false,
      selectedCard: null,
      targetMode: false,
    });
  },

  getMyPlayer: () => {
    const { gameState, localPlayerId } = get();
    if (!gameState) return null;
    return gameState.player1.id === localPlayerId ? gameState.player1 : gameState.player2;
  },

  getOpponentPlayer: () => {
    const { gameState, localPlayerId } = get();
    if (!gameState) return null;
    return gameState.player1.id === localPlayerId ? gameState.player2 : gameState.player1;
  },

  canPlayCard: (card: CardInstance) => {
    const { gameState, isMyTurn } = get();
    if (!gameState || !isMyTurn) return false;
    
    const player = get().getMyPlayer();
    if (!player) return false;
    
    if (card.cost > player.mana) return false;
    if (card.type === 'creature' && player.field.length >= MAX_FIELD_SIZE) return false;
    
    return true;
  },

  canAttack: (attacker: CardInstance) => {
    const { isMyTurn } = get();
    if (!isMyTurn) return false;
    return attacker.canAttack === true && !attacker.hasAttacked;
  },
}));

// Helper function to apply card effects
function applyCardEffects(state: GameState, card: CardInstance, isPlayer1: boolean): GameState {
  const updatedState = { ...state };
  const currentPlayer = isPlayer1 ? updatedState.player1 : updatedState.player2;
  const opponentPlayer = isPlayer1 ? updatedState.player2 : updatedState.player1;
  
  for (const effect of card.effects) {
    switch (effect.type) {
      case 'damage':
        if (effect.target === 'enemy') {
          opponentPlayer.health -= effect.value;
        } else if (effect.target === 'self') {
          currentPlayer.health -= effect.value;
        } else if (effect.target === 'all_enemies') {
          opponentPlayer.health -= effect.value;
          opponentPlayer.field = opponentPlayer.field.map(c => ({
            ...c,
            currentHealth: (c.currentHealth || c.health || 0) - effect.value,
          })).filter(c => (c.currentHealth || 0) > 0);
        } else if (effect.target === 'random_enemy') {
          if (opponentPlayer.field.length > 0) {
            const randomIndex = Math.floor(Math.random() * opponentPlayer.field.length);
            const target = opponentPlayer.field[randomIndex];
            const newHealth = (target.currentHealth || target.health || 0) - effect.value;
            if (newHealth <= 0) {
              opponentPlayer.field = opponentPlayer.field.filter((_, i) => i !== randomIndex);
              opponentPlayer.graveyard.push(target);
            } else {
              opponentPlayer.field[randomIndex] = { ...target, currentHealth: newHealth };
            }
          } else {
            opponentPlayer.health -= effect.value;
          }
        }
        break;
        
      case 'heal':
        if (effect.target === 'self') {
          currentPlayer.health = Math.min(currentPlayer.maxHealth, currentPlayer.health + effect.value);
        } else if (effect.target === 'all_allies') {
          currentPlayer.field = currentPlayer.field.map(c => ({
            ...c,
            currentHealth: Math.min(c.health || 0, (c.currentHealth || c.health || 0) + effect.value),
          }));
        }
        break;
        
      case 'draw':
        if (effect.target === 'self') {
          const playerRef = isPlayer1 ? updatedState.player1 : updatedState.player2;
          const drawn = drawCards(playerRef, effect.value);
          if (isPlayer1) {
            updatedState.player1 = drawn;
          } else {
            updatedState.player2 = drawn;
          }
        }
        break;
        
      case 'buff_attack':
        if (effect.target === 'all_allies') {
          currentPlayer.field = currentPlayer.field.map(c => ({
            ...c,
            currentAttack: (c.currentAttack || c.attack || 0) + effect.value,
          }));
        }
        break;
        
      case 'buff_health':
        if (effect.target === 'all_allies') {
          currentPlayer.field = currentPlayer.field.map(c => ({
            ...c,
            currentHealth: (c.currentHealth || c.health || 0) + effect.value,
            health: (c.health || 0) + effect.value,
          }));
        }
        break;
        
      case 'debuff_attack':
        if (effect.target === 'all_enemies') {
          opponentPlayer.field = opponentPlayer.field.map(c => ({
            ...c,
            currentAttack: Math.max(0, (c.currentAttack || c.attack || 0) - effect.value),
          }));
        }
        break;
    }
  }
  
  // Check win conditions
  if (updatedState.player1.health <= 0) {
    updatedState.phase = 'game_over';
    updatedState.winner = state.player2.id;
  } else if (updatedState.player2.health <= 0) {
    updatedState.phase = 'game_over';
    updatedState.winner = state.player1.id;
  }
  
  return updatedState;
}
