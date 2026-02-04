'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/', label: '홈', icon: '🏠' },
  { href: '/gacha', label: '가챠', icon: '🎴' },
  { href: '/collection', label: '컬렉션', icon: '📚' },
  { href: '/deck', label: '덱', icon: '🃏' },
  { href: '/battle', label: '배틀', icon: '⚔️' },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-gray-900 border-t border-gray-800 md:top-0 md:bottom-auto md:border-t-0 md:border-b">
      <div className="max-w-4xl mx-auto px-2">
        <div className="flex items-center justify-between h-14">
          {/* Logo - hidden on mobile */}
          <Link href="/" className="hidden md:flex items-center gap-2">
            <span className="text-xl">⚔️</span>
            <span className="font-bold">TCG 배틀</span>
          </Link>

          {/* Nav Items */}
          <div className="flex items-center justify-around w-full md:w-auto md:gap-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex flex-col md:flex-row items-center gap-0.5 px-3 py-1.5 rounded transition-colors ${
                    isActive ? 'bg-gray-800 text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <span className="text-lg md:text-base">{item.icon}</span>
                  <span className="text-xs md:text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}
