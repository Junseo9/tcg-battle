'use client';

import { motion } from 'framer-motion';
import { Card as CardType, CardInstance, RARITY_COLORS, ELEMENT_COLORS, ELEMENT_ICONS, RARITY_LABELS } from '@/types';

interface CardProps {
  card: CardType | CardInstance;
  size?: 'small' | 'medium' | 'large';
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  showStats?: boolean;
  flipped?: boolean;
  canAttack?: boolean;
  hasAttacked?: boolean;
}

const sizeClasses = {
  small: 'w-16 h-22',
  medium: 'w-28 h-40',
  large: 'w-44 h-60',
};

const badgeSizes = {
  small: 'w-4 h-4 text-[8px]',
  medium: 'w-5 h-5 text-xs',
  large: 'w-6 h-6 text-sm',
};

const iconSizes = {
  small: 'text-xs',
  medium: 'text-sm',
  large: 'text-lg',
};

const fontSizes = {
  small: { name: 'text-[7px] leading-tight', stats: 'text-[8px]', cost: 'text-[8px]', desc: 'text-[5px]' },
  medium: { name: 'text-[10px] leading-tight', stats: 'text-xs', cost: 'text-xs', desc: 'text-[7px]' },
  large: { name: 'text-sm leading-tight', stats: 'text-sm', cost: 'text-sm', desc: 'text-xs' },
};

const typeLabels = {
  creature: '하수인',
  spell: '주문',
};

export function Card({
  card,
  size = 'medium',
  onClick,
  selected = false,
  disabled = false,
  showStats = true,
  flipped = false,
  canAttack = false,
  hasAttacked = false,
}: CardProps) {
  const instance = 'instanceId' in card ? card : null;
  const currentHealth = instance?.currentHealth ?? card.health;
  const currentAttack = instance?.currentAttack ?? card.attack;
  const isDamaged = card.health && currentHealth && currentHealth < card.health;
  
  const rarityColor = RARITY_COLORS[card.rarity];
  const elementColor = ELEMENT_COLORS[card.element];
  const elementIcon = ELEMENT_ICONS[card.element];
  
  if (flipped) {
    return (
      <motion.div
        className={`${sizeClasses[size]} rounded-lg cursor-pointer relative overflow-hidden`}
        style={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          border: '2px solid #0f3460',
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onClick}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div className={`${size === 'small' ? 'text-2xl' : size === 'medium' ? 'text-3xl' : 'text-4xl'} opacity-30`}>🃏</div>
        </div>
        <div 
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg,
              transparent,
              transparent 10px,
              rgba(255,255,255,0.03) 10px,
              rgba(255,255,255,0.03) 20px
            )`,
          }}
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      className={`
        ${sizeClasses[size]} 
        rounded-lg 
        cursor-pointer 
        relative 
        overflow-hidden
        ${selected ? 'ring-4 ring-yellow-400 ring-opacity-75' : ''}
        ${disabled ? 'opacity-50 grayscale' : ''}
        ${canAttack && !hasAttacked ? 'ring-2 ring-green-400 animate-pulse' : ''}
        ${hasAttacked ? 'opacity-70' : ''}
      `}
      style={{
        background: `linear-gradient(135deg, ${elementColor}22 0%, #1a1a2e 50%, ${elementColor}22 100%)`,
        border: `2px solid ${rarityColor}`,
        boxShadow: selected 
          ? `0 0 20px ${rarityColor}80, inset 0 0 20px ${elementColor}20`
          : `0 4px 15px rgba(0,0,0,0.3), inset 0 0 20px ${elementColor}10`,
      }}
      whileHover={!disabled ? { scale: 1.05, y: -5 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      onClick={disabled ? undefined : onClick}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Cost Badge */}
      <div
        className={`
          absolute top-0.5 left-0.5 
          ${badgeSizes[size]}
          rounded-full 
          flex items-center justify-center 
          font-bold
        `}
        style={{
          background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
          boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
        }}
      >
        <span className="text-white">{card.cost}</span>
      </div>

      {/* Element Icon */}
      <div className={`absolute top-0.5 right-0.5 ${iconSizes[size]}`}>
        {elementIcon}
      </div>

      {/* Card Image Area */}
      <div 
        className={`mx-1 ${size === 'small' ? 'mt-5 h-[38%]' : size === 'medium' ? 'mt-6 h-[40%]' : 'mt-8 h-[40%]'} rounded bg-black/30 flex items-center justify-center overflow-hidden`}
        style={{
          border: `1px solid ${elementColor}40`,
        }}
      >
        {card.imageUrl ? (
          <div 
            className="w-full h-full bg-cover bg-center"
            style={{ 
              backgroundImage: `url(${card.imageUrl})`,
              filter: hasAttacked ? 'brightness(0.7)' : 'none',
            }}
          />
        ) : (
          <span className={size === 'small' ? 'text-lg' : size === 'medium' ? 'text-2xl' : 'text-3xl'}>{elementIcon}</span>
        )}
      </div>

      {/* Card Name */}
      <div 
        className={`
          mx-1 mt-1 px-1 
          text-center text-white font-semibold 
          truncate
          ${fontSizes[size].name}
        `}
        style={{
          textShadow: '0 1px 2px rgba(0,0,0,0.5)',
        }}
      >
        {card.name}
      </div>

      {/* Card Type & Rarity Badge */}
      <div className={`text-center ${fontSizes[size].desc} text-gray-400`}>
        <span style={{ color: rarityColor }}>{RARITY_LABELS[card.rarity]}</span>
        <span className="mx-0.5">·</span>
        <span>{typeLabels[card.type]}</span>
      </div>

      {/* Description (only for large cards) */}
      {size === 'large' && (
        <div 
          className={`mx-2 mt-1 ${fontSizes[size].desc} text-gray-300 text-center line-clamp-2`}
        >
          {card.description}
        </div>
      )}

      {/* Stats (for creatures) */}
      {showStats && card.type === 'creature' && (
        <div className={`absolute ${size === 'small' ? 'bottom-0.5 px-1' : 'bottom-1 px-2'} left-0 right-0 flex justify-between`}>
          {/* Attack */}
          <div
            className={`
              ${badgeSizes[size]}
              rounded-full 
              flex items-center justify-center 
              font-bold
            `}
            style={{
              background: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
            }}
          >
            <span className="text-black">{currentAttack}</span>
          </div>

          {/* Health */}
          <div
            className={`
              ${badgeSizes[size]}
              rounded-full 
              flex items-center justify-center 
              font-bold
              ${isDamaged ? 'animate-pulse' : ''}
            `}
            style={{
              background: isDamaged 
                ? 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)'
                : 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
              boxShadow: '0 1px 2px rgba(0,0,0,0.3)',
            }}
          >
            <span className={isDamaged ? 'text-white' : 'text-black'}>{currentHealth}</span>
          </div>
        </div>
      )}

      {/* Rarity Indicator */}
      <div 
        className="absolute bottom-0 left-0 right-0 h-1"
        style={{
          background: `linear-gradient(90deg, transparent, ${rarityColor}, transparent)`,
        }}
      />

      {/* Spell indicator */}
      {card.type === 'spell' && (
        <div className={`absolute ${size === 'small' ? 'bottom-1' : 'bottom-2'} left-0 right-0 text-center`}>
          <span className={`${size === 'small' ? 'text-[6px]' : 'text-[8px]'} text-purple-300`}>✨ 주문</span>
        </div>
      )}
    </motion.div>
  );
}
