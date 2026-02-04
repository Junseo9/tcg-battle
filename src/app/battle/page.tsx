'use client';

import { useState } from 'react';
import { useRoomStore } from '@/stores';
import { Lobby } from '@/components/battle';
import { RoomBattleBoard } from '@/components/battle/RoomBattleBoard';
import { Button } from '@/components/ui';

type BattleState = 'menu' | 'lobby' | 'battle';

export default function BattlePage() {
  const [battleState, setBattleState] = useState<BattleState>('menu');
  const { room, gameState, leaveRoom } = useRoomStore();

  const handleGoToLobby = () => {
    setBattleState('lobby');
  };

  const handleGameStart = () => {
    setBattleState('battle');
  };

  const handleCancel = () => {
    leaveRoom();
    setBattleState('menu');
  };

  const handleBackToMenu = () => {
    leaveRoom();
    setBattleState('menu');
  };

  // Auto-transition to battle when game starts
  if (room?.status === 'playing' && battleState !== 'battle') {
    setBattleState('battle');
  }

  return (
    <div className="min-h-screen">
      {battleState === 'menu' && (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4">
          <div className="text-6xl mb-6">⚔️</div>
          <h1 className="text-3xl font-bold mb-2">배틀</h1>
          <p className="text-gray-400 text-center mb-8">실시간 1:1 대결</p>
          
          <div className="space-y-3 w-full max-w-xs">
            <Button onClick={handleGoToLobby} size="lg" className="w-full">
              🎮 시작하기
            </Button>
          </div>
          
          {/* How to Play */}
          <div className="mt-8 max-w-md w-full bg-gray-800 rounded-lg p-4 text-sm">
            <h2 className="font-semibold mb-3">게임 방법</h2>
            <div className="space-y-2 text-xs text-gray-400">
              <p>1. <span className="text-white">방 만들기</span> 또는 <span className="text-white">방 참가</span>를 선택합니다.</p>
              <p>2. 방에 두 명이 모이면 <span className="text-white">준비</span> 버튼을 누릅니다.</p>
              <p>3. 모두 준비되면 게임이 시작됩니다.</p>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-700">
              <h3 className="text-blue-400 mb-2">턴 진행</h3>
              <ul className="text-gray-400 space-y-1">
                <li>• 턴 시작: 카드 1장 뽑기, 마나 +1</li>
                <li>• 카드 사용: 마나를 소모해 카드 사용</li>
                <li>• 공격: 하수인으로 상대 공격</li>
                <li>• 승리: 상대 영웅 HP를 0으로</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {battleState === 'lobby' && (
        <Lobby onGameStart={handleGameStart} onCancel={handleCancel} />
      )}

      {battleState === 'battle' && gameState && (
        <div className="h-[calc(100vh-4rem)]">
          <RoomBattleBoard />
          {gameState.phase === 'game_over' && (
            <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50">
              <Button size="lg" onClick={handleBackToMenu}>
                메뉴로 돌아가기
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
