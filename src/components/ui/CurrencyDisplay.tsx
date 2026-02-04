'use client';

import { motion } from 'framer-motion';
import { useCollectionStore } from '@/stores';

export function CurrencyDisplay() {
  const { currency } = useCollectionStore();

  return (
    <motion.div
      className="flex items-center gap-2 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 px-4 py-2 rounded-full border border-yellow-500/30"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <span className="text-xl">💎</span>
      <motion.span
        key={currency}
        className="font-bold text-yellow-400"
        initial={{ scale: 1.2 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500 }}
      >
        {currency.toLocaleString()}
      </motion.span>
    </motion.div>
  );
}
