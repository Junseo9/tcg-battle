'use client';

import { AnimatePresence } from 'framer-motion';
import { useRoomStore } from '@/stores';
import { CardInstance } from '@/types';
import { Card } from '@/components/card';
import { PlayerArea } from './PlayerArea';
import { TurnTimer } from './TurnTimer';
import { useState } from 'react';

export function RoomBattleBoard() {
  const { 
    gameState, 
    isMyTurn,
    playCard,
    attackWithCard,
    endTurn,
    getMyPlayer,
    getOpponentPlayer,
    canPlayCard,
    canAttack,
  } = useRoomStore();
  
  const [selectedCard, setSelectedCard] = useState<CardInstance | null>(null);
  const [targetMode, setTargetMode] = useState(false);

  if (!gameState) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        게임을 불러오는 중...
      </div>
    );
  }

  const myPlayer = getMyPlayer();
  const opponent = getOpponentPlayer();

  if (!myPlayer || !opponent) return null;

  const handleCardClick = (card: CardInstance, location: 'hand' | 'field') => {
    if (!isMyTurn()) return;

    if (location === 'hand' && canPlayCard(card)) {
      playCard(card.instanceId);
    } else if (location === 'field' && canAttack(card)) {
      setSelectedCard(card);
      setTargetMode(true);
    }
  };

  const handleTargetClick = (targetId: string) => {
    if (!targetMode || !selectedCard) return;
    
    attackWithCard(selectedCard.instanceId, targetId);
    setSelectedCard(null);
    setTargetMode(false);
  };

  const handleCancelTarget = () => {
    setSelectedCard(null);
    setTargetMode(false);
  };

  const handleEndTurn = () => {
    endTurn();
    setSelectedCard(null);
    setTargetMode(false);
  };

  return (
    <div className="h-full flex flex-col bg-gray-900 relative overflow-hidden">
      {/* Game over overlay */}
      <AnimatePresence>
        {gameState.phase === 'game_over' && (
          <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center">
            <div className="text-center">
              <h2 className="text-4xl font-bold mb-2">
                {gameState.winner === myPlayer.id ? (
                  <span className="text-yellow-400">🏆 승리!</span>
                ) : (
                  <span className="text-red-400">💀 패배</span>
                )}
              </h2>
              <p className="text-gray-400">
                {gameState.winner === myPlayer.id 
                  ? '배틀에서 승리했습니다!' 
                  : '다음에 다시 도전하세요!'}
              </p>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Turn indicator & Timer */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
        <TurnTimer 
          turnStartTime={gameState.turnStartTime}
          timeLimit={gameState.turnTimeLimit}
          isMyTurn={isMyTurn()}
        />
      </div>

      {/* Target mode indicator */}
      {targetMode && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-yellow-600 text-white px-4 py-2 rounded text-sm">
          공격 대상을 선택하세요
          <button onClick={handleCancelTarget} className="ml-2 text-yellow-200 hover:text-white">
            ✕ 취소
          </button>
        </div>
      )}

      {/* Opponent Area */}
      <PlayerArea
        player={opponent}
        isOpponent={true}
        isTargetMode={targetMode}
        onTargetClick={handleTargetClick}
      />

      {/* Center Divider */}
      <div className="relative h-12 flex items-center justify-center">
        <div className="absolute inset-x-0 top-1/2 h-px bg-gray-700" />
        <div className="relative z-10 bg-gray-800 px-4 py-1 rounded-full border border-gray-700">
          <span className="text-gray-400 text-sm">턴 {gameState.turn}</span>
        </div>
      </div>

      {/* My Area */}
      <PlayerArea
        player={myPlayer}
        isOpponent={false}
        isTargetMode={false}
        selectedCardId={selectedCard?.instanceId}
        onCardClick={handleCardClick}
      />

      {/* End Turn Button */}
      {isMyTurn() && gameState.phase !== 'game_over' && (
        <button
          className="absolute right-4 top-1/2 -translate-y-1/2 bg-green-600 hover:bg-green-700 text-white font-bold px-4 py-2 rounded"
          onClick={handleEndTurn}
        >
          턴 종료
        </button>
      )}
    </div>
  );
}
