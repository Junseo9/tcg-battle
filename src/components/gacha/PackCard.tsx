'use client';

import { motion } from 'framer-motion';
import { CardElement, ELEMENT_COLORS, ELEMENT_ICONS } from '@/types';

interface Pack {
  id: string;
  name: string;
  element: CardElement | null;
  description: string;
  color: string;
}

interface PackCardProps {
  pack: Pack;
  onClick: () => void;
  disabled?: boolean;
}

export function PackCard({ pack, onClick, disabled = false }: PackCardProps) {
  const icon = pack.element ? ELEMENT_ICONS[pack.element] : '🌀';
  
  return (
    <motion.button
      className={`
        relative w-40 h-56 rounded-xl overflow-hidden
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
      `}
      style={{
        background: `linear-gradient(135deg, ${pack.color}40 0%, #1a1a2e 50%, ${pack.color}40 100%)`,
        border: `2px solid ${pack.color}`,
        boxShadow: `0 8px 32px ${pack.color}40, inset 0 0 60px ${pack.color}20`,
      }}
      onClick={disabled ? undefined : onClick}
      whileHover={!disabled ? { scale: 1.05, y: -10 } : {}}
      whileTap={!disabled ? { scale: 0.95 } : {}}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      {/* Shine effect */}
      <motion.div
        className="absolute inset-0 opacity-0"
        style={{
          background: 'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.2) 50%, transparent 70%)',
        }}
        animate={{
          x: ['-100%', '200%'],
          opacity: [0, 1, 0],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 3,
        }}
      />

      {/* Pack icon */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <motion.span 
          className="text-6xl"
          animate={{ 
            rotateY: [0, 360],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          {icon}
        </motion.span>
      </div>

      {/* Pack info */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
        <h3 className="text-white font-bold text-lg">{pack.name}</h3>
        <p className="text-gray-300 text-xs mt-1">{pack.description}</p>
      </div>

      {/* Decorative corners */}
      <div 
        className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 rounded-tl"
        style={{ borderColor: pack.color }}
      />
      <div 
        className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 rounded-tr"
        style={{ borderColor: pack.color }}
      />
      <div 
        className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 rounded-bl"
        style={{ borderColor: pack.color }}
      />
      <div 
        className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 rounded-br"
        style={{ borderColor: pack.color }}
      />
    </motion.button>
  );
}
