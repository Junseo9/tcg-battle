'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card as CardType, RARITY_COLORS } from '@/types';
import { Card } from '@/components/card';

interface CardRevealProps {
  cards: CardType[];
  onComplete: () => void;
}

export function CardReveal({ cards, onComplete }: CardRevealProps) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [showingCard, setShowingCard] = useState<number | null>(null);

  const handleReveal = (index: number) => {
    if (showingCard !== null) return;
    setShowingCard(index);
    
    setTimeout(() => {
      setRevealedCount((prev) => prev + 1);
      setShowingCard(null);
    }, 800);
  };

  const allRevealed = revealedCount >= cards.length;

  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="max-w-3xl w-full px-4">
        {/* Header */}
        <h2 className="text-xl font-bold text-center text-white mb-6">
          {allRevealed ? '🎉 뽑기 완료!' : `탭하여 공개 (${revealedCount}/${cards.length})`}
        </h2>

        {/* Cards Grid */}
        <div className="flex flex-wrap justify-center gap-3">
          {cards.map((card, index) => {
            const isRevealed = index < revealedCount || showingCard === index;
            const rarityColor = RARITY_COLORS[card.rarity];

            return (
              <motion.div
                key={`${card.id}-${index}`}
                className="relative cursor-pointer"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: index * 0.05, type: 'spring' }}
                onClick={() => !isRevealed && handleReveal(index)}
              >
                {/* Glow effect for revealed cards */}
                <AnimatePresence>
                  {showingCard === index && (
                    <motion.div
                      className="absolute inset-0 rounded-lg"
                      style={{
                        background: `radial-gradient(circle, ${rarityColor}60 0%, transparent 70%)`,
                        filter: 'blur(15px)',
                      }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1.5, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                    />
                  )}
                </AnimatePresence>

                <motion.div
                  animate={
                    showingCard === index
                      ? { rotateY: [0, 180], scale: [1, 1.2, 1] }
                      : {}
                  }
                  transition={{ duration: 0.4 }}
                >
                  <Card
                    card={card}
                    size="medium"
                    flipped={index >= revealedCount && showingCard !== index}
                  />
                </motion.div>

                {/* UR particle effect */}
                {isRevealed && card.rarity === 'ur' && (
                  <div className="absolute inset-0 pointer-events-none">
                    {[...Array(6)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-1 h-1 bg-yellow-400 rounded-full"
                        style={{
                          left: `${50 + (Math.random() - 0.5) * 80}%`,
                          top: `${50 + (Math.random() - 0.5) * 80}%`,
                        }}
                        animate={{
                          y: [0, -30],
                          opacity: [1, 0],
                        }}
                        transition={{
                          duration: 0.8,
                          repeat: Infinity,
                          delay: Math.random() * 0.3,
                        }}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* Complete button */}
        {allRevealed && (
          <motion.div
            className="mt-6 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <button
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded"
              onClick={onComplete}
            >
              확인
            </button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
