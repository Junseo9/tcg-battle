'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Card, CardRarity, RARITY_PROBABILITIES } from '@/types';
import { allCards, getCardsByElement } from '@/data/cards';

interface OwnedCard {
  cardId: string;
  count: number;
}

interface CollectionStore {
  // State
  ownedCards: OwnedCard[];
  currency: number; // In-game currency for gacha
  pityCounter: number; // Pity system counter
  
  // Actions
  addCard: (cardId: string) => void;
  removeCard: (cardId: string) => boolean;
  pullCard: (packElement?: Card['element'] | null) => Card | null;
  pullMultiple: (count: number, packElement?: Card['element'] | null) => Card[];
  addCurrency: (amount: number) => void;
  spendCurrency: (amount: number) => boolean;
  resetCollection: () => void;
  
  // Getters
  getOwnedCardCount: (cardId: string) => number;
  getOwnedCards: () => Card[];
  getTotalCards: () => number;
  canAffordPull: (count?: number) => boolean;
}

const SINGLE_PULL_COST = 100;
const MULTI_PULL_COST = 900; // 10 pulls for 9x cost
const PITY_THRESHOLD = 50; // Guaranteed epic+ after 50 pulls
const INITIAL_CURRENCY = 1000; // Starting currency for new players

// Weighted random selection based on rarity
const selectRarity = (pityCounter: number): CardRarity => {
  // Pity system: guarantee SSR or better after threshold
  if (pityCounter >= PITY_THRESHOLD) {
    const rand = Math.random();
    if (rand < 0.2) return 'ur'; // 20% UR at pity
    return 'ssr'; // 80% SSR at pity
  }
  
  const rand = Math.random();
  let cumulative = 0;
  
  for (const [rarity, prob] of Object.entries(RARITY_PROBABILITIES)) {
    cumulative += prob;
    if (rand < cumulative) {
      return rarity as CardRarity;
    }
  }
  
  return 'r';
};

// Select random card from pool
const selectCard = (rarity: CardRarity, element?: Card['element'] | null): Card => {
  let pool = allCards.filter(card => card.rarity === rarity);
  
  // Filter by element if specified
  if (element) {
    const elementPool = pool.filter(card => card.element === element);
    if (elementPool.length > 0) {
      pool = elementPool;
    }
  }
  
  // Fallback if pool is empty
  if (pool.length === 0) {
    pool = allCards.filter(card => card.rarity === rarity);
  }
  
  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex];
};

export const useCollectionStore = create<CollectionStore>()(
  persist(
    (set, get) => ({
      ownedCards: [],
      currency: INITIAL_CURRENCY,
      pityCounter: 0,

      addCard: (cardId: string) => {
        set((state) => {
          const existing = state.ownedCards.find(c => c.cardId === cardId);
          if (existing) {
            return {
              ownedCards: state.ownedCards.map(c =>
                c.cardId === cardId ? { ...c, count: c.count + 1 } : c
              ),
            };
          }
          return {
            ownedCards: [...state.ownedCards, { cardId, count: 1 }],
          };
        });
      },

      removeCard: (cardId: string) => {
        const { ownedCards } = get();
        const existing = ownedCards.find(c => c.cardId === cardId);
        if (!existing || existing.count <= 0) return false;
        
        set((state) => ({
          ownedCards: state.ownedCards.map(c =>
            c.cardId === cardId ? { ...c, count: c.count - 1 } : c
          ).filter(c => c.count > 0),
        }));
        return true;
      },

      pullCard: (packElement?: Card['element'] | null) => {
        const { currency, pityCounter } = get();
        if (currency < SINGLE_PULL_COST) return null;
        
        // Select rarity with pity
        const rarity = selectRarity(pityCounter);
        
        // Select card
        const card = selectCard(rarity, packElement);
        
        // Update state
        set((state) => ({
          currency: state.currency - SINGLE_PULL_COST,
          pityCounter: rarity === 'ssr' || rarity === 'ur' ? 0 : state.pityCounter + 1,
        }));
        
        // Add to collection
        get().addCard(card.id);
        
        return card;
      },

      pullMultiple: (count: number, packElement?: Card['element'] | null) => {
        const cost = count === 10 ? MULTI_PULL_COST : count * SINGLE_PULL_COST;
        const { currency } = get();
        if (currency < cost) return [];
        
        const cards: Card[] = [];
        let currentPity = get().pityCounter;
        
        for (let i = 0; i < count; i++) {
          const rarity = selectRarity(currentPity);
          const card = selectCard(rarity, packElement);
          cards.push(card);
          
          if (rarity === 'ssr' || rarity === 'ur') {
            currentPity = 0;
          } else {
            currentPity++;
          }
          
          get().addCard(card.id);
        }
        
        set({
          currency: get().currency - cost,
          pityCounter: currentPity,
        });
        
        return cards;
      },

      addCurrency: (amount: number) => {
        set((state) => ({
          currency: state.currency + amount,
        }));
      },

      spendCurrency: (amount: number) => {
        const { currency } = get();
        if (currency < amount) return false;
        set({ currency: currency - amount });
        return true;
      },

      resetCollection: () => {
        set({
          ownedCards: [],
          currency: INITIAL_CURRENCY,
          pityCounter: 0,
        });
      },

      getOwnedCardCount: (cardId: string) => {
        const { ownedCards } = get();
        const owned = ownedCards.find(c => c.cardId === cardId);
        return owned?.count || 0;
      },

      getOwnedCards: () => {
        const { ownedCards } = get();
        return ownedCards
          .filter(c => c.count > 0)
          .map(owned => {
            const card = allCards.find(c => c.id === owned.cardId);
            return card;
          })
          .filter((card): card is Card => card !== undefined);
      },

      getTotalCards: () => {
        const { ownedCards } = get();
        return ownedCards.reduce((sum, c) => sum + c.count, 0);
      },

      canAffordPull: (count = 1) => {
        const { currency } = get();
        const cost = count === 10 ? MULTI_PULL_COST : count * SINGLE_PULL_COST;
        return currency >= cost;
      },
    }),
    {
      name: 'tcg-collection',
    }
  )
);
