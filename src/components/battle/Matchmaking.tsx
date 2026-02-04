'use client';

import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useGameStore, useDeckStore } from '@/stores';
import { allCards } from '@/data/cards';
import { Button } from '@/components/ui';

interface MatchmakingProps {
  onMatchFound: () => void;
  onCancel: () => void;
}

export function Matchmaking({ onMatchFound, onCancel }: MatchmakingProps) {
  const [status, setStatus] = useState<'selecting' | 'searching' | 'found'>('selecting');
  const [searchTime, setSearchTime] = useState(0);
  const { decks, getActiveDeck, getDeckCards, setActiveDeck, isDeckValid } = useDeckStore();
  const { initGame, startGame } = useGameStore();
  
  const activeDeck = getActiveDeck();
  const validDecks = decks.filter(d => isDeckValid(d.id));

  useEffect(() => {
    if (status !== 'searching') return;
    
    const interval = setInterval(() => {
      setSearchTime((prev) => prev + 1);
    }, 1000);
    
    const matchTimeout = setTimeout(() => {
      setStatus('found');
      
      if (activeDeck) {
        const playerDeck = getDeckCards(activeDeck.id);
        const aiDeck = shuffleArray([...allCards]).slice(0, 15);
        while (aiDeck.length < 20) {
          const randomCard = allCards[Math.floor(Math.random() * allCards.length)];
          aiDeck.push(randomCard);
        }
        
        initGame(aiDeck, playerDeck, uuidv4());
        
        setTimeout(() => {
          startGame();
          onMatchFound();
        }, 1000);
      }
    }, 1500 + Math.random() * 1500);
    
    return () => {
      clearInterval(interval);
      clearTimeout(matchTimeout);
    };
  }, [status, activeDeck, getDeckCards, initGame, startGame, onMatchFound]);

  const handleStartSearch = () => {
    if (!activeDeck || !isDeckValid(activeDeck.id)) return;
    setStatus('searching');
    setSearchTime(0);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
      {status === 'selecting' && (
        <div className="text-center max-w-sm w-full">
          <h2 className="text-xl font-bold mb-4">덱 선택</h2>
          
          {validDecks.length === 0 ? (
            <div className="text-gray-400 mb-4 text-sm">
              <p>사용 가능한 덱이 없습니다</p>
              <p className="text-xs mt-1">10장 이상의 덱을 만들어주세요</p>
            </div>
          ) : (
            <div className="space-y-2 mb-4">
              {validDecks.map((deck) => (
                <button
                  key={deck.id}
                  className={`w-full p-3 rounded border text-left text-sm transition-colors ${
                    activeDeck?.id === deck.id 
                      ? 'bg-blue-900/50 border-blue-500' 
                      : 'bg-gray-800 border-gray-700 hover:border-gray-600'
                  }`}
                  onClick={() => setActiveDeck(deck.id)}
                >
                  <h3 className="font-semibold">{deck.name}</h3>
                  <p className="text-xs text-gray-400">{deck.cardIds.length}장</p>
                </button>
              ))}
            </div>
          )}
          
          <div className="flex gap-2 justify-center">
            <Button variant="ghost" onClick={onCancel}>취소</Button>
            <Button 
              onClick={handleStartSearch}
              disabled={!activeDeck || !isDeckValid(activeDeck.id)}
            >
              매칭 시작
            </Button>
          </div>
        </div>
      )}

      {status === 'searching' && (
        <div className="text-center">
          <div className="text-4xl mb-4">🔍</div>
          <h2 className="text-xl font-bold mb-2">상대 찾는 중...</h2>
          <p className="text-gray-400 text-sm mb-4">{searchTime}초</p>
          <Button variant="ghost" onClick={onCancel}>취소</Button>
        </div>
      )}

      {status === 'found' && (
        <div className="text-center">
          <div className="text-4xl mb-4">⚔️</div>
          <h2 className="text-xl font-bold text-green-400 mb-2">상대 발견!</h2>
          <p className="text-gray-400 text-sm">배틀 준비 중...</p>
        </div>
      )}
    </div>
  );
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
