'use client';

import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useCollectionStore } from '@/stores';
import { Card as CardType, CardElement } from '@/types';
import { themePacks } from '@/data/cards';
import { CardReveal } from '@/components/gacha';
import { Button, CurrencyDisplay } from '@/components/ui';

type PullType = 'single' | 'multi';

export default function GachaPage() {
  const [pulledCards, setPulledCards] = useState<CardType[]>([]);
  const [isRevealing, setIsRevealing] = useState(false);
  
  const { pullCard, pullMultiple, canAffordPull } = useCollectionStore();
  
  const handlePull = (packId: string, type: PullType) => {
    const pack = themePacks.find(p => p.id === packId);
    if (!pack) return;
    
    const element = pack.element as CardElement | null;
    
    if (type === 'single') {
      const card = pullCard(element);
      if (card) {
        setPulledCards([card]);
        setIsRevealing(true);
      }
    } else {
      const cards = pullMultiple(10, element);
      if (cards.length > 0) {
        setPulledCards(cards);
        setIsRevealing(true);
      }
    }
  };

  const handleRevealComplete = () => {
    setIsRevealing(false);
    setPulledCards([]);
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">가챠</h1>
            <p className="text-sm text-gray-400">팩을 열어 카드를 수집하세요</p>
          </div>
          <CurrencyDisplay />
        </div>

        {/* Packs Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
          {themePacks.map((pack) => (
            <div key={pack.id} className="bg-gray-800 rounded-lg p-3">
              <div 
                className="w-full aspect-square rounded-lg mb-2 flex items-center justify-center text-3xl"
                style={{ backgroundColor: pack.color + '30' }}
              >
                {pack.element === 'fire' && '🔥'}
                {pack.element === 'water' && '💧'}
                {pack.element === 'nature' && '🌿'}
                {pack.element === 'shadow' && '🌑'}
                {!pack.element && '✨'}
              </div>
              <div className="text-sm font-semibold mb-1">{pack.name}</div>
              <div className="text-xs text-gray-400 mb-2">{pack.description}</div>
              <div className="space-y-1">
                <Button
                  size="sm"
                  className="w-full text-xs"
                  onClick={() => handlePull(pack.id, 'single')}
                  disabled={!canAffordPull(1)}
                >
                  💎100 - 1회
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="w-full text-xs"
                  onClick={() => handlePull(pack.id, 'multi')}
                  disabled={!canAffordPull(10)}
                >
                  💎900 - 10회
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Rates Info */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h2 className="font-semibold mb-3 text-center">뽑기 확률</h2>
          <div className="grid grid-cols-4 gap-2 text-center text-sm">
            <div>
              <div className="text-gray-400 font-bold">60%</div>
              <div className="text-xs text-gray-500">R</div>
            </div>
            <div>
              <div className="text-blue-400 font-bold">25%</div>
              <div className="text-xs text-gray-500">SR</div>
            </div>
            <div>
              <div className="text-purple-400 font-bold">12%</div>
              <div className="text-xs text-gray-500">SSR</div>
            </div>
            <div>
              <div className="text-yellow-400 font-bold">3%</div>
              <div className="text-xs text-gray-500">UR</div>
            </div>
          </div>
          <p className="text-center text-gray-500 text-xs mt-3">
            50회 연속 SSR 미등장 시 SSR 이상 확정
          </p>
        </div>

        {/* Card Reveal Modal */}
        <AnimatePresence>
          {isRevealing && pulledCards.length > 0 && (
            <CardReveal
              cards={pulledCards}
              onComplete={handleRevealComplete}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
