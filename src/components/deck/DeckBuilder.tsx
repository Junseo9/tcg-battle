'use client';

import { useState, useMemo } from 'react';
import { useDeckStore, useCollectionStore } from '@/stores';
import { Card as CardType, CardElement, CardRarity, MAX_DECK_SIZE } from '@/types';
import { Card } from '@/components/card';
import { Button } from '@/components/ui';
import { allCards } from '@/data/cards';

interface DeckBuilderProps {
  deckId: string;
  onClose: () => void;
}

type FilterElement = CardElement | 'all';
type FilterRarity = CardRarity | 'all';

export function DeckBuilder({ deckId, onClose }: DeckBuilderProps) {
  const { getDeck, getDeckCards, addCardToDeck, removeCardFromDeck, renameDeck, getDeckCardCount } = useDeckStore();
  const { getOwnedCardCount } = useCollectionStore();
  
  const [filterElement, setFilterElement] = useState<FilterElement>('all');
  const [filterRarity, setFilterRarity] = useState<FilterRarity>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [deckName, setDeckName] = useState('');
  
  const deck = getDeck(deckId);
  const deckCards = getDeckCards(deckId);
  
  const availableCards = useMemo(() => {
    let cards = allCards;
    if (filterElement !== 'all') cards = cards.filter(c => c.element === filterElement);
    if (filterRarity !== 'all') cards = cards.filter(c => c.rarity === filterRarity);
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      cards = cards.filter(c => c.name.toLowerCase().includes(query));
    }
    return cards;
  }, [filterElement, filterRarity, searchQuery]);

  if (!deck) {
    return <div className="text-center text-gray-400 py-8">덱을 찾을 수 없습니다</div>;
  }

  const handleAddCard = (card: CardType) => {
    addCardToDeck(deckId, card.id);
  };

  const handleRemoveCard = (card: CardType) => {
    removeCardFromDeck(deckId, card.id);
  };

  const handleSaveName = () => {
    if (deckName.trim()) renameDeck(deckId, deckName.trim());
    setIsEditing(false);
  };

  const groupedDeckCards = useMemo(() => {
    const groups: Record<string, { card: CardType; count: number }> = {};
    deckCards.forEach(card => {
      if (groups[card.id]) groups[card.id].count++;
      else groups[card.id] = { card, count: 1 };
    });
    return Object.values(groups);
  }, [deckCards]);

  return (
    <div className="fixed inset-0 z-40 bg-gray-900 overflow-y-auto">
      <div className="max-w-6xl mx-auto px-4 py-4 pb-20">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={onClose}>← 뒤로</Button>
            {isEditing ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={deckName}
                  onChange={(e) => setDeckName(e.target.value)}
                  className="bg-gray-800 text-white px-2 py-1 rounded border border-gray-600 text-sm"
                  autoFocus
                />
                <Button size="sm" onClick={handleSaveName}>저장</Button>
              </div>
            ) : (
              <h1 
                className="text-xl font-bold cursor-pointer hover:text-blue-400"
                onClick={() => { setDeckName(deck.name); setIsEditing(true); }}
              >
                {deck.name} ✏️
              </h1>
            )}
          </div>
          <div className="text-sm">
            <span className={deck.cardIds.length >= 10 ? 'text-green-400' : 'text-yellow-400'}>
              {deck.cardIds.length}
            </span>
            <span className="text-gray-400">/{MAX_DECK_SIZE}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Available Cards */}
          <div className="lg:col-span-2">
            <h2 className="font-semibold mb-2 text-sm">카드 목록</h2>
            
            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-3">
              <input
                type="text"
                placeholder="검색..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 min-w-[120px] bg-gray-800 text-white px-2 py-1.5 rounded text-sm border border-gray-700"
              />
              <select
                value={filterElement}
                onChange={(e) => setFilterElement(e.target.value as FilterElement)}
                className="bg-gray-800 text-white px-2 py-1.5 rounded text-sm border border-gray-700"
              >
                <option value="all">전체 속성</option>
                <option value="fire">🔥 불</option>
                <option value="water">💧 물</option>
                <option value="nature">🌿 자연</option>
                <option value="shadow">🌑 어둠</option>
              </select>
              <select
                value={filterRarity}
                onChange={(e) => setFilterRarity(e.target.value as FilterRarity)}
                className="bg-gray-800 text-white px-2 py-1.5 rounded text-sm border border-gray-700"
              >
                <option value="all">전체 등급</option>
                <option value="r">R</option>
                <option value="sr">SR</option>
                <option value="ssr">SSR</option>
                <option value="ur">UR</option>
              </select>
            </div>

            {/* Cards Grid */}
            <div className="flex flex-wrap gap-2">
              {availableCards.map((card) => {
                const inDeckCount = getDeckCardCount(deckId, card.id);
                const canAdd = inDeckCount < 2 && deck.cardIds.length < MAX_DECK_SIZE;
                
                return (
                  <div
                    key={card.id}
                    className={`relative cursor-pointer ${!canAdd ? 'opacity-50' : ''}`}
                    onClick={() => canAdd && handleAddCard(card)}
                  >
                    <Card card={card} size="small" />
                    {inDeckCount > 0 && (
                      <div className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
                        {inDeckCount}
                      </div>
                    )}
                    {!canAdd && inDeckCount >= 2 && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded">
                        <span className="text-xs text-yellow-400 font-bold">MAX</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Deck */}
          <div className="lg:col-span-1">
            <h2 className="font-semibold mb-2 text-sm">현재 덱</h2>
            
            <div className="bg-gray-800 rounded-lg p-3 min-h-[300px]">
              {groupedDeckCards.length === 0 ? (
                <div className="text-center text-gray-400 py-6 text-sm">
                  <p>덱이 비어있습니다</p>
                  <p className="text-xs mt-1">카드를 클릭해서 추가하세요</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {groupedDeckCards.map(({ card, count }) => (
                    <div
                      key={card.id}
                      className="flex items-center gap-2 bg-gray-700/50 p-1.5 rounded text-xs"
                    >
                      <div 
                        className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0 bg-blue-600"
                      >
                        {card.cost}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium truncate">{card.name}</p>
                      </div>
                      <span className="text-gray-400">×{count}</span>
                      <button
                        className="w-4 h-4 flex items-center justify-center text-red-400 hover:bg-red-900/30 rounded"
                        onClick={() => handleRemoveCard(card)}
                      >
                        −
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            {/* Deck Stats */}
            <div className="mt-3 bg-gray-800 rounded-lg p-3 text-xs">
              <h3 className="font-semibold mb-2">덱 정보</h3>
              <div className="grid grid-cols-2 gap-1 text-gray-400">
                <div>총 카드:</div>
                <div className="text-white">{deck.cardIds.length}장</div>
                <div>평균 비용:</div>
                <div className="text-white">
                  {deckCards.length > 0 
                    ? (deckCards.reduce((sum, c) => sum + c.cost, 0) / deckCards.length).toFixed(1)
                    : '-'
                  }
                </div>
                <div>하수인:</div>
                <div className="text-white">{deckCards.filter(c => c.type === 'creature').length}장</div>
                <div>주문:</div>
                <div className="text-white">{deckCards.filter(c => c.type === 'spell').length}장</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
