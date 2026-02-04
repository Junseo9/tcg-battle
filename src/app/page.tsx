'use client';

import Link from 'next/link';
import { useCollectionStore, useDeckStore } from '@/stores';
import { Button, CurrencyDisplay } from '@/components/ui';

export default function HomePage() {
  const { getTotalCards, addCurrency } = useCollectionStore();
  const { decks } = useDeckStore();
  
  const totalCards = getTotalCards();
  const validDecks = decks.filter(d => d.cardIds.length >= 10).length;

  const features = [
    { icon: '🎴', title: '가챠', href: '/gacha', desc: '카드 뽑기' },
    { icon: '📚', title: '컬렉션', href: '/collection', desc: '보유 카드' },
    { icon: '🃏', title: '덱 빌더', href: '/deck', desc: '덱 구성' },
    { icon: '⚔️', title: '배틀', href: '/battle', desc: '대전' },
  ];

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">TCG 배틀</h1>
          <p className="text-gray-400">카드를 수집하고 대결하세요</p>
        </div>

        {/* Stats */}
        <div className="flex justify-center gap-6 mb-8">
          <div className="text-center">
            <div className="text-2xl font-bold">{totalCards}</div>
            <div className="text-sm text-gray-400">보유 카드</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold">{validDecks}</div>
            <div className="text-sm text-gray-400">배틀 덱</div>
          </div>
          <CurrencyDisplay />
        </div>

        {/* Quick Actions */}
        <div className="flex justify-center gap-3 mb-8">
          <Link href="/gacha">
            <Button>🎴 팩 열기</Button>
          </Link>
          <Link href="/battle">
            <Button variant="secondary">⚔️ 배틀</Button>
          </Link>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          {features.map((f) => (
            <Link key={f.href} href={f.href}>
              <div className="p-4 rounded-lg bg-gray-800 hover:bg-gray-700 transition-colors text-center">
                <div className="text-2xl mb-1">{f.icon}</div>
                <div className="font-semibold">{f.title}</div>
                <div className="text-xs text-gray-400">{f.desc}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Free Gems */}
        <div className="p-4 rounded-lg bg-gray-800 text-center">
          <p className="text-gray-300 mb-3">💎 무료 젬 받기</p>
          <Button variant="success" onClick={() => addCurrency(500)}>
            500 젬 받기
          </Button>
        </div>

        {/* Elements Info */}
        <div className="mt-8 grid grid-cols-4 gap-2 text-center text-sm">
          {[
            { icon: '🔥', name: '불', color: 'text-red-400' },
            { icon: '💧', name: '물', color: 'text-blue-400' },
            { icon: '🌿', name: '자연', color: 'text-green-400' },
            { icon: '🌑', name: '어둠', color: 'text-purple-400' },
          ].map((el) => (
            <div key={el.name} className="p-2 rounded bg-gray-800">
              <div className="text-xl">{el.icon}</div>
              <div className={el.color}>{el.name}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
