'use client';

import { Card as CardType, CardInstance } from '@/types';
import { Card } from './Card';

interface CardGridProps {
  cards: (CardType | CardInstance)[];
  onCardClick?: (card: CardType | CardInstance) => void;
  selectedCardId?: string;
  size?: 'small' | 'medium' | 'large';
  emptyMessage?: string;
  cardCounts?: Record<string, number>;
}

export function CardGrid({
  cards,
  onCardClick,
  selectedCardId,
  size = 'medium',
  emptyMessage = 'No cards',
  cardCounts,
}: CardGridProps) {
  if (cards.length === 0) {
    return (
      <div className="flex items-center justify-center h-40 text-gray-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {cards.map((card, index) => {
        const cardId = 'instanceId' in card ? card.instanceId : card.id;
        const count = cardCounts?.[card.id];
        
        return (
          <div key={`${cardId}-${index}`} className="relative">
            <Card
              card={card}
              size={size}
              onClick={() => onCardClick?.(card)}
              selected={selectedCardId === cardId}
            />
            {count !== undefined && count > 1 && (
              <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
                ×{count}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
