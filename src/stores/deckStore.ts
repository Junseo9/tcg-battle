'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Card, MIN_DECK_SIZE, MAX_DECK_SIZE } from '@/types';
import { allCards } from '@/data/cards';

interface Deck {
  id: string;
  name: string;
  cardIds: string[];
  createdAt: number;
  updatedAt: number;
}

interface DeckStore {
  // State
  decks: Deck[];
  activeDeckId: string | null;
  
  // Actions
  createDeck: (name: string) => string;
  deleteDeck: (deckId: string) => void;
  renameDeck: (deckId: string, newName: string) => void;
  addCardToDeck: (deckId: string, cardId: string) => boolean;
  removeCardFromDeck: (deckId: string, cardId: string) => boolean;
  setActiveDeck: (deckId: string | null) => void;
  duplicateDeck: (deckId: string) => string | null;
  
  // Getters
  getDeck: (deckId: string) => Deck | undefined;
  getActiveDeck: () => Deck | undefined;
  getDeckCards: (deckId: string) => Card[];
  isDeckValid: (deckId: string) => boolean;
  getDeckCardCount: (deckId: string, cardId: string) => number;
}

const MAX_COPIES_PER_CARD = 2;

export const useDeckStore = create<DeckStore>()(
  persist(
    (set, get) => ({
      decks: [],
      activeDeckId: null,

      createDeck: (name: string) => {
        const id = `deck_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newDeck: Deck = {
          id,
          name,
          cardIds: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        set((state) => ({
          decks: [...state.decks, newDeck],
        }));
        
        return id;
      },

      deleteDeck: (deckId: string) => {
        set((state) => ({
          decks: state.decks.filter(d => d.id !== deckId),
          activeDeckId: state.activeDeckId === deckId ? null : state.activeDeckId,
        }));
      },

      renameDeck: (deckId: string, newName: string) => {
        set((state) => ({
          decks: state.decks.map(d =>
            d.id === deckId
              ? { ...d, name: newName, updatedAt: Date.now() }
              : d
          ),
        }));
      },

      addCardToDeck: (deckId: string, cardId: string) => {
        const deck = get().getDeck(deckId);
        if (!deck) return false;
        
        // Check max deck size
        if (deck.cardIds.length >= MAX_DECK_SIZE) return false;
        
        // Check max copies per card
        const currentCount = deck.cardIds.filter(id => id === cardId).length;
        if (currentCount >= MAX_COPIES_PER_CARD) return false;
        
        set((state) => ({
          decks: state.decks.map(d =>
            d.id === deckId
              ? { ...d, cardIds: [...d.cardIds, cardId], updatedAt: Date.now() }
              : d
          ),
        }));
        
        return true;
      },

      removeCardFromDeck: (deckId: string, cardId: string) => {
        const deck = get().getDeck(deckId);
        if (!deck) return false;
        
        const cardIndex = deck.cardIds.indexOf(cardId);
        if (cardIndex === -1) return false;
        
        set((state) => ({
          decks: state.decks.map(d => {
            if (d.id !== deckId) return d;
            const newCardIds = [...d.cardIds];
            newCardIds.splice(cardIndex, 1);
            return { ...d, cardIds: newCardIds, updatedAt: Date.now() };
          }),
        }));
        
        return true;
      },

      setActiveDeck: (deckId: string | null) => {
        set({ activeDeckId: deckId });
      },

      duplicateDeck: (deckId: string) => {
        const deck = get().getDeck(deckId);
        if (!deck) return null;
        
        const newId = `deck_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        const newDeck: Deck = {
          id: newId,
          name: `${deck.name} (Copy)`,
          cardIds: [...deck.cardIds],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        set((state) => ({
          decks: [...state.decks, newDeck],
        }));
        
        return newId;
      },

      getDeck: (deckId: string) => {
        return get().decks.find(d => d.id === deckId);
      },

      getActiveDeck: () => {
        const { decks, activeDeckId } = get();
        if (!activeDeckId) return undefined;
        return decks.find(d => d.id === activeDeckId);
      },

      getDeckCards: (deckId: string) => {
        const deck = get().getDeck(deckId);
        if (!deck) return [];
        
        return deck.cardIds
          .map(cardId => allCards.find(c => c.id === cardId))
          .filter((card): card is Card => card !== undefined);
      },

      isDeckValid: (deckId: string) => {
        const deck = get().getDeck(deckId);
        if (!deck) return false;
        
        const cardCount = deck.cardIds.length;
        return cardCount >= MIN_DECK_SIZE && cardCount <= MAX_DECK_SIZE;
      },

      getDeckCardCount: (deckId: string, cardId: string) => {
        const deck = get().getDeck(deckId);
        if (!deck) return 0;
        return deck.cardIds.filter(id => id === cardId).length;
      },
    }),
    {
      name: 'tcg-decks',
    }
  )
);
