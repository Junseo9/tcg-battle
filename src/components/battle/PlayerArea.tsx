'use client';

import { motion } from 'framer-motion';
import { Player, CardInstance } from '@/types';
import { Card } from '@/components/card';

interface PlayerAreaProps {
  player: Player;
  isOpponent: boolean;
  isTargetMode: boolean;
  selectedCardId?: string;
  onCardClick?: (card: CardInstance, location: 'hand' | 'field') => void;
  onTargetClick?: (targetId: string) => void;
}

export function PlayerArea({
  player,
  isOpponent,
  isTargetMode,
  selectedCardId,
  onCardClick,
  onTargetClick,
}: PlayerAreaProps) {
  const healthPercentage = (player.health / player.maxHealth) * 100;
  const healthColor = healthPercentage > 50 ? 'bg-green-500' : healthPercentage > 25 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className={`flex-1 flex flex-col ${isOpponent ? 'flex-col-reverse' : ''} p-4`}>
      {/* Hero/Avatar Area */}
      <div className="flex items-center justify-center gap-4 py-2">
        {/* Mana */}
        <div className="flex items-center gap-1">
          {[...Array(10)].map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full border ${
                i < player.mana 
                  ? 'bg-blue-500 border-blue-400' 
                  : 'bg-gray-700 border-gray-600'
              }`}
            />
          ))}
          <span className="text-blue-400 ml-1 text-xs font-semibold">
            {player.mana}/{player.maxMana}
          </span>
        </div>

        {/* Hero Portrait */}
        <div
          className={`
            relative w-16 h-16 rounded-full overflow-hidden
            ${isTargetMode && isOpponent ? 'cursor-pointer ring-2 ring-red-500' : ''}
          `}
          onClick={() => isTargetMode && isOpponent && onTargetClick?.(player.id)}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center text-2xl">
            {isOpponent ? '👿' : '🦸'}
          </div>
          
          {/* Health bar */}
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-gray-800">
            <div
              className={`h-full ${healthColor} transition-all`}
              style={{ width: `${healthPercentage}%` }}
            />
          </div>
        </div>

        {/* Health Text */}
        <div className="text-center">
          <div className="text-xl font-bold text-white">{player.health}</div>
          <div className="text-xs text-gray-400">HP</div>
        </div>

        {/* Deck count */}
        <div className="text-center">
          <div className="text-sm font-bold text-gray-400">{player.deck.length}</div>
          <div className="text-xs text-gray-500">덱</div>
        </div>
      </div>

      {/* Field */}
      <div className={`flex-1 flex items-center justify-center ${isOpponent ? 'mb-2' : 'mt-2'}`}>
        <div className="flex gap-2 min-h-[100px] items-center">
          {player.field.length === 0 ? (
            <div className="text-gray-600 text-xs">필드가 비어있습니다</div>
          ) : (
            player.field.map((card) => {
              const isSelected = selectedCardId === card.instanceId;
              const canBeTargeted = isTargetMode && isOpponent;
              
              return (
                <div
                  key={card.instanceId}
                  className={canBeTargeted ? 'cursor-pointer' : ''}
                  onClick={() => {
                    if (canBeTargeted) {
                      onTargetClick?.(card.instanceId);
                    } else if (!isOpponent) {
                      onCardClick?.(card, 'field');
                    }
                  }}
                >
                  <Card
                    card={card}
                    size="small"
                    selected={isSelected}
                    canAttack={!isOpponent && card.canAttack}
                    hasAttacked={card.hasAttacked}
                    disabled={isOpponent && !canBeTargeted}
                  />
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Hand - Only show for player, not opponent */}
      <div className={`flex justify-center gap-1 ${isOpponent ? 'mt-2' : 'mb-2'}`}>
        {isOpponent ? (
          // Show card backs for opponent
          player.hand.map((_, i) => (
            <div key={i}>
              <Card
                card={{
                  id: 'hidden',
                  name: 'Hidden',
                  element: 'shadow',
                  type: 'creature',
                  rarity: 'r',
                  cost: 0,
                  effects: [],
                  description: '',
                  imageUrl: '',
                }}
                size="small"
                flipped={true}
              />
            </div>
          ))
        ) : (
          // Show actual cards for player
          player.hand.map((card, i) => (
            <motion.div
              key={card.instanceId}
              whileHover={{ y: -15, zIndex: 10 }}
              style={{ zIndex: i }}
              onClick={() => onCardClick?.(card, 'hand')}
              className="cursor-pointer"
            >
              <Card
                card={card}
                size="small"
                selected={selectedCardId === card.instanceId}
                disabled={card.cost > player.mana}
              />
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
