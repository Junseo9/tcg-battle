'use client';

import { useState, useMemo } from 'react';
import { useCollectionStore } from '@/stores';
import { Card as CardType, CardElement, CardRarity, ELEMENT_COLORS, RARITY_COLORS, RARITY_LABELS, ELEMENT_LABELS } from '@/types';
import { allCards } from '@/data/cards';
import { Card } from '@/components/card';
import { Button } from '@/components/ui';

type FilterElement = CardElement | 'all';
type FilterRarity = CardRarity | 'all';
type ViewMode = 'owned' | 'all';

export default function CollectionPage() {
  const [filterElement, setFilterElement] = useState<FilterElement>('all');
  const [filterRarity, setFilterRarity] = useState<FilterRarity>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('owned');
  const [selectedCard, setSelectedCard] = useState<CardType | null>(null);
  
  const { getOwnedCardCount } = useCollectionStore();
  
  const displayCards = useMemo(() => {
    let cards = allCards;
    
    if (viewMode === 'owned') {
      cards = cards.filter(c => getOwnedCardCount(c.id) > 0);
    }
    if (filterElement !== 'all') {
      cards = cards.filter(c => c.element === filterElement);
    }
    if (filterRarity !== 'all') {
      cards = cards.filter(c => c.rarity === filterRarity);
    }
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      cards = cards.filter(c => 
        c.name.toLowerCase().includes(query) ||
        c.description.toLowerCase().includes(query)
      );
    }
    
    return cards;
  }, [filterElement, filterRarity, searchQuery, viewMode, getOwnedCardCount]);

  const stats = useMemo(() => {
    const owned = allCards.filter(c => getOwnedCardCount(c.id) > 0);
    return {
      total: allCards.length,
      owned: owned.length,
      percentage: Math.round((owned.length / allCards.length) * 100),
    };
  }, [getOwnedCardCount]);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">컬렉션</h1>
            <p className="text-sm text-gray-400">{stats.owned}/{stats.total} ({stats.percentage}%)</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          <input
            type="text"
            placeholder="검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 min-w-[150px] bg-gray-800 text-white px-3 py-2 rounded text-sm border border-gray-700"
          />
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as ViewMode)}
            className="bg-gray-800 text-white px-3 py-2 rounded text-sm border border-gray-700"
          >
            <option value="owned">보유만</option>
            <option value="all">전체</option>
          </select>
          <select
            value={filterElement}
            onChange={(e) => setFilterElement(e.target.value as FilterElement)}
            className="bg-gray-800 text-white px-3 py-2 rounded text-sm border border-gray-700"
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
            className="bg-gray-800 text-white px-3 py-2 rounded text-sm border border-gray-700"
          >
            <option value="all">전체 등급</option>
            <option value="r">R</option>
            <option value="sr">SR</option>
            <option value="ssr">SSR</option>
            <option value="ur">UR</option>
          </select>
        </div>

        {/* Cards Grid */}
        <div className="flex flex-wrap gap-3 justify-center">
          {displayCards.map((card) => {
            const owned = getOwnedCardCount(card.id);
            
            return (
              <div
                key={card.id}
                className={`relative cursor-pointer ${owned === 0 && viewMode === 'all' ? 'opacity-40' : ''}`}
                onClick={() => setSelectedCard(card)}
              >
                <Card card={card} size="medium" />
                {owned > 0 && (
                  <div className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {owned}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {displayCards.length === 0 && (
          <div className="text-center text-gray-400 py-8">
            <p>카드가 없습니다</p>
          </div>
        )}

        {/* Card Detail Modal */}
        {selectedCard && (
          <div
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setSelectedCard(null)}
          >
            <div
              className="bg-gray-900 rounded-lg p-4 max-w-sm w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex gap-4">
                <Card card={selectedCard} size="large" />
                <div className="flex-1 text-sm">
                  <h2 className="text-lg font-bold mb-1">{selectedCard.name}</h2>
                  <div className="flex gap-1 mb-2">
                    <span 
                      className="px-2 py-0.5 rounded text-xs font-bold"
                      style={{ backgroundColor: RARITY_COLORS[selectedCard.rarity] + '30', color: RARITY_COLORS[selectedCard.rarity] }}
                    >
                      {RARITY_LABELS[selectedCard.rarity]}
                    </span>
                    <span 
                      className="px-2 py-0.5 rounded text-xs"
                      style={{ backgroundColor: ELEMENT_COLORS[selectedCard.element] + '30', color: ELEMENT_COLORS[selectedCard.element] }}
                    >
                      {ELEMENT_LABELS[selectedCard.element]}
                    </span>
                  </div>
                  <p className="text-gray-300 text-xs mb-2">{selectedCard.description}</p>
                  {selectedCard.flavorText && (
                    <p className="text-gray-500 italic text-xs mb-2">"{selectedCard.flavorText}"</p>
                  )}
                  <div className="text-xs space-y-1">
                    <div>비용: <span className="text-blue-400">{selectedCard.cost}</span></div>
                    {selectedCard.type === 'creature' && (
                      <>
                        <div>공격력: <span className="text-yellow-400">{selectedCard.attack}</span></div>
                        <div>체력: <span className="text-green-400">{selectedCard.health}</span></div>
                      </>
                    )}
                    <div>보유: <span className="text-white">{getOwnedCardCount(selectedCard.id)}장</span></div>
                  </div>
                </div>
              </div>
              <Button className="w-full mt-4" variant="ghost" onClick={() => setSelectedCard(null)}>
                닫기
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
