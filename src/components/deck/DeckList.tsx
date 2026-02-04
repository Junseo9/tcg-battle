'use client';

import { useDeckStore } from '@/stores';
import { MIN_DECK_SIZE, MAX_DECK_SIZE } from '@/types';

interface DeckListProps {
  onSelectDeck: (deckId: string) => void;
  selectedDeckId?: string | null;
}

export function DeckList({ onSelectDeck, selectedDeckId }: DeckListProps) {
  const { decks, deleteDeck, isDeckValid } = useDeckStore();

  if (decks.length === 0) {
    return (
      <div className="text-center text-gray-400 py-6 text-sm">
        <p>덱이 없습니다</p>
        <p className="text-xs mt-1">새 덱을 만들어보세요</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {decks.map((deck) => {
        const isValid = isDeckValid(deck.id);
        const isSelected = selectedDeckId === deck.id;
        
        return (
          <div
            key={deck.id}
            className={`p-3 rounded-lg border cursor-pointer transition-colors ${
              isSelected 
                ? 'bg-blue-900/30 border-blue-500' 
                : 'bg-gray-800 border-gray-700 hover:border-gray-600'
            }`}
            onClick={() => onSelectDeck(deck.id)}
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-sm">{deck.name}</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-xs ${isValid ? 'text-green-400' : 'text-yellow-400'}`}>
                    {deck.cardIds.length}/{MAX_DECK_SIZE}장
                  </span>
                  {!isValid && (
                    <span className="text-xs text-yellow-400">(최소 {MIN_DECK_SIZE}장)</span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {isValid && <span className="text-green-400 text-xs">✓</span>}
                <button
                  className="p-1.5 text-red-400 hover:bg-red-900/30 rounded text-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (confirm('이 덱을 삭제하시겠습니까?')) {
                      deleteDeck(deck.id);
                    }
                  }}
                >
                  🗑️
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
