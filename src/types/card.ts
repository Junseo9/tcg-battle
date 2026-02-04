// Card Types and Interfaces

export type CardRarity = 'r' | 'sr' | 'ssr' | 'ur';
export type CardElement = 'fire' | 'water' | 'nature' | 'shadow';
export type CardType = 'creature' | 'spell';

export type EffectType = 
  | 'damage'      // Deal damage to target
  | 'heal'        // Restore health
  | 'draw'        // Draw cards
  | 'buff_attack' // Increase attack
  | 'buff_health' // Increase health
  | 'debuff_attack' // Decrease attack
  | 'lifesteal'   // Deal damage and heal for same amount
  | 'burn'        // Deal damage over time
  | 'shield'      // Prevent next damage
  | 'taunt';      // Must be attacked first

export interface CardEffect {
  type: EffectType;
  value: number;
  target: 'self' | 'enemy' | 'enemy_creature' | 'all_enemies' | 'all_allies' | 'random_enemy';
  description: string;
}

export interface Card {
  id: string;
  name: string;
  element: CardElement;
  type: CardType;
  rarity: CardRarity;
  cost: number; // Mana cost
  attack?: number; // Only for creatures
  health?: number; // Only for creatures
  effects: CardEffect[];
  description: string;
  imageUrl: string;
  flavorText?: string;
}

export interface CardInstance extends Card {
  instanceId: string;
  currentHealth?: number;
  currentAttack?: number;
  hasAttacked?: boolean;
  buffs?: CardEffect[];
  canAttack?: boolean;
}

// Rarity probabilities for gacha
export const RARITY_PROBABILITIES: Record<CardRarity, number> = {
  r: 0.60,    // 60%
  sr: 0.25,   // 25%
  ssr: 0.12,  // 12%
  ur: 0.03,   // 3%
};

// Rarity colors for UI
export const RARITY_COLORS: Record<CardRarity, string> = {
  r: '#9CA3AF',    // Gray
  sr: '#3B82F6',   // Blue
  ssr: '#A855F7',  // Purple
  ur: '#F59E0B',   // Gold/Orange
};

// Rarity labels for display
export const RARITY_LABELS: Record<CardRarity, string> = {
  r: 'R',
  sr: 'SR',
  ssr: 'SSR',
  ur: 'UR',
};

// Element colors for UI
export const ELEMENT_COLORS: Record<CardElement, string> = {
  fire: '#EF4444',    // Red
  water: '#3B82F6',   // Blue
  nature: '#22C55E',  // Green
  shadow: '#8B5CF6',  // Purple
};

// Element icons (emoji for placeholder)
export const ELEMENT_ICONS: Record<CardElement, string> = {
  fire: '🔥',
  water: '💧',
  nature: '🌿',
  shadow: '🌑',
};

// Element labels for display
export const ELEMENT_LABELS: Record<CardElement, string> = {
  fire: '불',
  water: '물',
  nature: '자연',
  shadow: '어둠',
};
