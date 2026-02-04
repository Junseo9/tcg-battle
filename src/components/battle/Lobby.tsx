'use client';

import { useState } from 'react';
import { useRoomStore, useDeckStore } from '@/stores';
import { Button } from '@/components/ui';

interface LobbyProps {
  onGameStart: () => void;
  onCancel: () => void;
}

export function Lobby({ onGameStart, onCancel }: LobbyProps) {
  const [mode, setMode] = useState<'menu' | 'create' | 'join'>('menu');
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('플레이어');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { room, createRoom, joinRoom, leaveRoom, setReady, isHost } = useRoomStore();
  const { decks, getActiveDeck, setActiveDeck, isDeckValid } = useDeckStore();
  
  const activeDeck = getActiveDeck();
  const validDecks = decks.filter(d => isDeckValid(d.id));

  const handleCreateRoom = async () => {
    if (!activeDeck || !isDeckValid(activeDeck.id)) {
      setError('유효한 덱을 선택해주세요');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      const code = await createRoom(playerName, activeDeck.id);
      setRoomCode(code);
    } catch (err) {
      setError('방 생성에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!activeDeck || !isDeckValid(activeDeck.id)) {
      setError('유효한 덱을 선택해주세요');
      return;
    }
    
    if (!roomCode || roomCode.length !== 6) {
      setError('올바른 방 코드를 입력해주세요');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    
    try {
      await joinRoom(roomCode.toUpperCase(), playerName, activeDeck.id);
    } catch (err) {
      setError('방 참가에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReady = () => {
    setReady(true);
  };

  const handleCancel = () => {
    leaveRoom();
    setMode('menu');
    setRoomCode('');
    setError(null);
  };

  // Check if game should start
  if (room?.status === 'playing') {
    onGameStart();
    return null;
  }

  // In a room - show lobby
  if (room) {
    const bothReady = room.host.isReady && room.guest?.isReady;
    const amIReady = isHost() ? room.host.isReady : room.guest?.isReady;
    
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
        <div className="bg-gray-800 rounded-lg p-6 max-w-sm w-full">
          <h2 className="text-xl font-bold text-center mb-4">대기실</h2>
          
          {/* Room Code */}
          <div className="text-center mb-6">
            <p className="text-gray-400 text-sm mb-1">방 코드</p>
            <p className="text-3xl font-mono font-bold tracking-wider">{room.code}</p>
          </div>
          
          {/* Players */}
          <div className="space-y-3 mb-6">
            {/* Host */}
            <div className={`flex items-center justify-between p-3 rounded ${room.host.isReady ? 'bg-green-900/30' : 'bg-gray-700'}`}>
              <div>
                <span className="text-xs text-gray-400">방장</span>
                <p className="font-semibold">{room.host.name || '대기 중...'}</p>
              </div>
              {room.host.isReady && <span className="text-green-400 text-sm">준비 완료 ✓</span>}
            </div>
            
            {/* Guest */}
            <div className={`flex items-center justify-between p-3 rounded ${room.guest?.isReady ? 'bg-green-900/30' : 'bg-gray-700'}`}>
              <div>
                <span className="text-xs text-gray-400">상대</span>
                <p className="font-semibold">{room.guest?.name || '대기 중...'}</p>
              </div>
              {room.guest?.isReady && <span className="text-green-400 text-sm">준비 완료 ✓</span>}
            </div>
          </div>
          
          {/* Status */}
          {bothReady && (
            <p className="text-center text-green-400 mb-4">게임 시작 중...</p>
          )}
          
          {/* Actions */}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleCancel} className="flex-1">
              나가기
            </Button>
            {room.guest && !amIReady && (
              <Button onClick={handleReady} className="flex-1">
                준비
              </Button>
            )}
            {amIReady && !bothReady && (
              <Button disabled className="flex-1 opacity-50">
                준비 완료
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Menu
  if (mode === 'menu') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
        <div className="text-6xl mb-6">⚔️</div>
        <h1 className="text-3xl font-bold mb-2">배틀</h1>
        <p className="text-gray-400 mb-8">실시간 1:1 대결</p>
        
        {validDecks.length === 0 ? (
          <div className="text-center">
            <p className="text-yellow-400 mb-2">배틀 가능한 덱이 없습니다</p>
            <p className="text-gray-500 text-sm mb-4">10장 이상의 덱을 만들어주세요</p>
            <Button variant="secondary" onClick={() => window.location.href = '/deck'}>
              덱 빌더로 이동
            </Button>
          </div>
        ) : (
          <div className="space-y-3 w-full max-w-xs">
            <Button onClick={() => setMode('create')} className="w-full">
              🏠 방 만들기
            </Button>
            <Button onClick={() => setMode('join')} variant="secondary" className="w-full">
              🚪 방 참가
            </Button>
            <Button onClick={onCancel} variant="ghost" className="w-full">
              뒤로
            </Button>
          </div>
        )}
      </div>
    );
  }

  // Create Room
  if (mode === 'create') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
        <div className="bg-gray-800 rounded-lg p-6 max-w-sm w-full">
          <h2 className="text-xl font-bold mb-4">방 만들기</h2>
          
          {/* Player Name */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">닉네임</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded text-sm border border-gray-600"
              maxLength={12}
            />
          </div>
          
          {/* Deck Selection */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">덱 선택</label>
            <div className="space-y-2">
              {validDecks.map((deck) => (
                <button
                  key={deck.id}
                  className={`w-full p-2 rounded border text-left text-sm ${
                    activeDeck?.id === deck.id 
                      ? 'bg-blue-900/50 border-blue-500' 
                      : 'bg-gray-700 border-gray-600'
                  }`}
                  onClick={() => setActiveDeck(deck.id)}
                >
                  {deck.name} ({deck.cardIds.length}장)
                </button>
              ))}
            </div>
          </div>
          
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setMode('menu')} className="flex-1">
              취소
            </Button>
            <Button onClick={handleCreateRoom} disabled={isLoading} className="flex-1">
              {isLoading ? '생성 중...' : '방 만들기'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Join Room
  if (mode === 'join') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
        <div className="bg-gray-800 rounded-lg p-6 max-w-sm w-full">
          <h2 className="text-xl font-bold mb-4">방 참가</h2>
          
          {/* Room Code */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">방 코드</label>
            <input
              type="text"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded text-sm border border-gray-600 font-mono text-center text-lg tracking-wider"
              maxLength={6}
              placeholder="XXXXXX"
            />
          </div>
          
          {/* Player Name */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">닉네임</label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full bg-gray-700 text-white px-3 py-2 rounded text-sm border border-gray-600"
              maxLength={12}
            />
          </div>
          
          {/* Deck Selection */}
          <div className="mb-4">
            <label className="block text-sm text-gray-400 mb-1">덱 선택</label>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {validDecks.map((deck) => (
                <button
                  key={deck.id}
                  className={`w-full p-2 rounded border text-left text-sm ${
                    activeDeck?.id === deck.id 
                      ? 'bg-blue-900/50 border-blue-500' 
                      : 'bg-gray-700 border-gray-600'
                  }`}
                  onClick={() => setActiveDeck(deck.id)}
                >
                  {deck.name} ({deck.cardIds.length}장)
                </button>
              ))}
            </div>
          </div>
          
          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}
          
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setMode('menu')} className="flex-1">
              취소
            </Button>
            <Button onClick={handleJoinRoom} disabled={isLoading} className="flex-1">
              {isLoading ? '참가 중...' : '참가'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
