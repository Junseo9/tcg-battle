'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface TurnTimerProps {
  turnStartTime: number;
  timeLimit: number;
  isMyTurn: boolean;
}

export function TurnTimer({ turnStartTime, timeLimit, isMyTurn }: TurnTimerProps) {
  const [timeLeft, setTimeLeft] = useState(timeLimit / 1000);
  
  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Date.now() - turnStartTime;
      const remaining = Math.max(0, (timeLimit - elapsed) / 1000);
      setTimeLeft(Math.ceil(remaining));
    }, 100);
    
    return () => clearInterval(interval);
  }, [turnStartTime, timeLimit]);
  
  const percentage = (timeLeft / (timeLimit / 1000)) * 100;
  const isLow = timeLeft <= 10;
  
  return (
    <motion.div
      className={`
        relative w-24 h-24 rounded-full
        ${isMyTurn ? 'ring-4 ring-green-500' : 'ring-4 ring-gray-600'}
      `}
      animate={isLow && isMyTurn ? { scale: [1, 1.05, 1] } : {}}
      transition={{ repeat: Infinity, duration: 0.5 }}
    >
      {/* Background circle */}
      <svg className="w-full h-full -rotate-90">
        <circle
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke="#374151"
          strokeWidth="8"
        />
        <motion.circle
          cx="48"
          cy="48"
          r="44"
          fill="none"
          stroke={isLow ? '#EF4444' : isMyTurn ? '#22C55E' : '#6B7280'}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 44}`}
          strokeDashoffset={`${2 * Math.PI * 44 * (1 - percentage / 100)}`}
          transition={{ duration: 0.1 }}
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          key={timeLeft}
          className={`text-2xl font-bold ${isLow ? 'text-red-400' : 'text-white'}`}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
        >
          {timeLeft}
        </motion.span>
        <span className={`text-xs ${isMyTurn ? 'text-green-400' : 'text-gray-400'}`}>
          {isMyTurn ? 'Your Turn' : 'Waiting'}
        </span>
      </div>
    </motion.div>
  );
}
