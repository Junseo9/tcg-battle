'use client';

import { useState } from 'react';
import { useDeckStore } from '@/stores';
import { DeckList, DeckBuilder } from '@/components/deck';
import { Button } from '@/components/ui';

export default function DeckPage() {
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null);
  const [isBuilding, setIsBuilding] = useState(false);
  const { createDeck, decks } = useDeckStore();

  const handleCreateDeck = () => {
    const deckName = `덱 ${decks.length + 1}`;
    const newDeckId = createDeck(deckName);
    setSelectedDeckId(newDeckId);
    setIsBuilding(true);
  };

  const handleSelectDeck = (deckId: string) => {
    setSelectedDeckId(deckId);
  };

  const handleEditDeck = () => {
    if (selectedDeckId) {
      setIsBuilding(true);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">덱 빌더</h1>
            <p className="text-sm text-gray-400">배틀 덱을 구성하세요</p>
          </div>
          <Button onClick={handleCreateDeck}>+ 새 덱</Button>
        </div>

        {/* Rules */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6 text-sm">
          <h2 className="font-semibold mb-2">덱 규칙</h2>
          <ul className="text-gray-400 space-y-1 text-xs">
            <li>• 최소 10장 / 최대 20장</li>
            <li>• 동일 카드 최대 2장</li>
            <li>• 모든 속성 혼합 가능</li>
          </ul>
        </div>

        {/* Deck List */}
        <div className="mb-6">
          <h2 className="font-semibold mb-3">내 덱</h2>
          <DeckList onSelectDeck={handleSelectDeck} selectedDeckId={selectedDeckId} />
        </div>

        {/* Edit Button */}
        {selectedDeckId && (
          <div className="text-center">
            <Button onClick={handleEditDeck}>덱 편집</Button>
          </div>
        )}

        {/* Deck Builder Modal */}
        {isBuilding && selectedDeckId && (
          <DeckBuilder deckId={selectedDeckId} onClose={() => setIsBuilding(false)} />
        )}
      </div>
    </div>
  );
}
