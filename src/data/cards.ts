import { Card } from '@/types';

// Fire Cards - High attack, direct damage
export const fireCards: Card[] = [
  {
    id: 'fire_001',
    name: '화염 정령',
    element: 'fire',
    type: 'creature',
    rarity: 'r',
    cost: 1,
    attack: 2,
    health: 1,
    effects: [],
    description: '작지만 강렬한 불의 정령.',
    imageUrl: '/cards/fire_sprite.png',
    flavorText: '작은 불꽃도 큰 화염이 될 수 있다.',
  },
  {
    id: 'fire_002',
    name: '지옥 늑대',
    element: 'fire',
    type: 'creature',
    rarity: 'r',
    cost: 2,
    attack: 3,
    health: 2,
    effects: [],
    description: '화산에서 태어난 늑대.',
    imageUrl: '/cards/inferno_wolf.png',
  },
  {
    id: 'fire_003',
    name: '파이어볼',
    element: 'fire',
    type: 'spell',
    rarity: 'sr',
    cost: 3,
    effects: [
      {
        type: 'damage',
        value: 4,
        target: 'enemy_creature',
        description: '적 하수인에게 4 피해.',
      },
    ],
    description: '적 하수인에게 4 피해를 줍니다.',
    imageUrl: '/cards/fireball.png',
  },
  {
    id: 'fire_004',
    name: '화산 드래곤',
    element: 'fire',
    type: 'creature',
    rarity: 'ssr',
    cost: 5,
    attack: 5,
    health: 4,
    effects: [
      {
        type: 'damage',
        value: 2,
        target: 'all_enemies',
        description: '모든 적에게 2 피해.',
      },
    ],
    description: '등장: 모든 적 하수인에게 2 피해.',
    imageUrl: '/cards/pyroclastic_dragon.png',
    flavorText: '그 숨결은 산을 재로 만든다.',
  },
  {
    id: 'fire_005',
    name: '화염 폭발',
    element: 'fire',
    type: 'spell',
    rarity: 'r',
    cost: 2,
    effects: [
      {
        type: 'damage',
        value: 3,
        target: 'enemy',
        description: '적 영웅에게 3 피해.',
      },
    ],
    description: '적 영웅에게 3 피해를 줍니다.',
    imageUrl: '/cards/flame_burst.png',
  },
  {
    id: 'fire_006',
    name: '불사조 군주',
    element: 'fire',
    type: 'creature',
    rarity: 'ur',
    cost: 7,
    attack: 6,
    health: 6,
    effects: [
      {
        type: 'damage',
        value: 3,
        target: 'all_enemies',
        description: '모든 적에게 3 피해.',
      },
    ],
    description: '등장: 모든 적에게 3 피해.',
    imageUrl: '/cards/phoenix_lord.png',
    flavorText: '재에서 다시 일어나리라.',
  },
];

// Water Cards - Healing, defensive, card draw
export const waterCards: Card[] = [
  {
    id: 'water_001',
    name: '파도 소환사',
    element: 'water',
    type: 'creature',
    rarity: 'r',
    cost: 1,
    attack: 1,
    health: 3,
    effects: [],
    description: '얕은 바다의 수호자.',
    imageUrl: '/cards/tide_caller.png',
  },
  {
    id: 'water_002',
    name: '치유의 비',
    element: 'water',
    type: 'spell',
    rarity: 'r',
    cost: 2,
    effects: [
      {
        type: 'heal',
        value: 4,
        target: 'self',
        description: '아군 영웅 체력 4 회복.',
      },
    ],
    description: '아군 영웅의 체력을 4 회복합니다.',
    imageUrl: '/cards/healing_rain.png',
  },
  {
    id: 'water_003',
    name: '심해 수호자',
    element: 'water',
    type: 'creature',
    rarity: 'sr',
    cost: 3,
    attack: 2,
    health: 5,
    effects: [
      {
        type: 'taunt',
        value: 0,
        target: 'self',
        description: '도발: 적은 이 하수인을 먼저 공격해야 함.',
      },
    ],
    description: '도발',
    imageUrl: '/cards/deep_sea_guardian.png',
  },
  {
    id: 'water_004',
    name: '조류의 지혜',
    element: 'water',
    type: 'spell',
    rarity: 'sr',
    cost: 3,
    effects: [
      {
        type: 'draw',
        value: 2,
        target: 'self',
        description: '카드 2장 뽑기.',
      },
    ],
    description: '카드를 2장 뽑습니다.',
    imageUrl: '/cards/tidal_wisdom.png',
    flavorText: '바다는 모든 것을 기억한다.',
  },
  {
    id: 'water_005',
    name: '서리 뱀',
    element: 'water',
    type: 'creature',
    rarity: 'ssr',
    cost: 4,
    attack: 3,
    health: 4,
    effects: [
      {
        type: 'heal',
        value: 2,
        target: 'self',
        description: '아군 영웅 체력 2 회복.',
      },
    ],
    description: '등장: 아군 영웅의 체력을 2 회복.',
    imageUrl: '/cards/frost_serpent.png',
  },
  {
    id: 'water_006',
    name: '리바이어던',
    element: 'water',
    type: 'creature',
    rarity: 'ur',
    cost: 8,
    attack: 7,
    health: 8,
    effects: [
      {
        type: 'heal',
        value: 5,
        target: 'self',
        description: '아군 영웅 체력 5 회복.',
      },
      {
        type: 'draw',
        value: 2,
        target: 'self',
        description: '카드 2장 뽑기.',
      },
    ],
    description: '등장: 체력 5 회복, 카드 2장 뽑기.',
    imageUrl: '/cards/leviathan.png',
    flavorText: '심연의 고대 지배자.',
  },
];

// Nature Cards - Buff effects, balanced stats
export const natureCards: Card[] = [
  {
    id: 'nature_001',
    name: '숲 요정',
    element: 'nature',
    type: 'creature',
    rarity: 'r',
    cost: 1,
    attack: 1,
    health: 2,
    effects: [
      {
        type: 'buff_attack',
        value: 1,
        target: 'all_allies',
        description: '모든 아군 하수인 공격력 +1.',
      },
    ],
    description: '등장: 모든 아군 하수인 공격력 +1.',
    imageUrl: '/cards/forest_sprite.png',
  },
  {
    id: 'nature_002',
    name: '고대 나무',
    element: 'nature',
    type: 'creature',
    rarity: 'r',
    cost: 2,
    attack: 2,
    health: 3,
    effects: [],
    description: '자연의 마법으로 깨어난 나무.',
    imageUrl: '/cards/ancient_treant.png',
  },
  {
    id: 'nature_003',
    name: '야생의 성장',
    element: 'nature',
    type: 'spell',
    rarity: 'sr',
    cost: 2,
    effects: [
      {
        type: 'buff_attack',
        value: 2,
        target: 'all_allies',
        description: '모든 아군 하수인 공격력 +2.',
      },
    ],
    description: '모든 아군 하수인에게 공격력 +2.',
    imageUrl: '/cards/wild_growth.png',
  },
  {
    id: 'nature_004',
    name: '숲 수호자',
    element: 'nature',
    type: 'creature',
    rarity: 'sr',
    cost: 4,
    attack: 3,
    health: 4,
    effects: [
      {
        type: 'buff_health',
        value: 2,
        target: 'all_allies',
        description: '모든 아군 하수인 체력 +2.',
      },
    ],
    description: '등장: 모든 아군 하수인 체력 +2.',
    imageUrl: '/cards/grove_keeper.png',
  },
  {
    id: 'nature_005',
    name: '에메랄드 드레이크',
    element: 'nature',
    type: 'creature',
    rarity: 'ssr',
    cost: 5,
    attack: 4,
    health: 5,
    effects: [
      {
        type: 'heal',
        value: 3,
        target: 'all_allies',
        description: '모든 아군 하수인 체력 3 회복.',
      },
    ],
    description: '등장: 모든 아군 하수인 체력 3 회복.',
    imageUrl: '/cards/emerald_drake.png',
  },
  {
    id: 'nature_006',
    name: '세계수',
    element: 'nature',
    type: 'creature',
    rarity: 'ur',
    cost: 9,
    attack: 5,
    health: 10,
    effects: [
      {
        type: 'buff_attack',
        value: 2,
        target: 'all_allies',
        description: '모든 아군 하수인 +2/+2.',
      },
      {
        type: 'buff_health',
        value: 2,
        target: 'all_allies',
        description: '모든 아군 하수인 +2/+2.',
      },
      {
        type: 'taunt',
        value: 0,
        target: 'self',
        description: '도발',
      },
    ],
    description: '도발. 등장: 모든 아군 하수인 +2/+2.',
    imageUrl: '/cards/world_tree.png',
    flavorText: '모든 생명의 근원.',
  },
];

// Shadow Cards - High risk/reward, lifesteal, debuffs
export const shadowCards: Card[] = [
  {
    id: 'shadow_001',
    name: '영혼 불꽃',
    element: 'shadow',
    type: 'creature',
    rarity: 'r',
    cost: 1,
    attack: 2,
    health: 1,
    effects: [
      {
        type: 'lifesteal',
        value: 0,
        target: 'self',
        description: '생명력 흡수: 피해만큼 영웅 회복.',
      },
    ],
    description: '생명력 흡수',
    imageUrl: '/cards/soul_wisp.png',
  },
  {
    id: 'shadow_002',
    name: '어둠의 계약',
    element: 'shadow',
    type: 'spell',
    rarity: 'r',
    cost: 2,
    effects: [
      {
        type: 'draw',
        value: 2,
        target: 'self',
        description: '카드 2장 뽑기.',
      },
      {
        type: 'damage',
        value: 2,
        target: 'self',
        description: '아군 영웅에게 2 피해.',
      },
    ],
    description: '카드 2장 뽑기. 아군 영웅에게 2 피해.',
    imageUrl: '/cards/dark_pact.png',
    flavorText: '힘에는 항상 대가가 따른다.',
  },
  {
    id: 'shadow_003',
    name: '악몽 추적자',
    element: 'shadow',
    type: 'creature',
    rarity: 'sr',
    cost: 3,
    attack: 4,
    health: 2,
    effects: [
      {
        type: 'lifesteal',
        value: 0,
        target: 'self',
        description: '생명력 흡수',
      },
    ],
    description: '생명력 흡수',
    imageUrl: '/cards/nightmare_stalker.png',
  },
  {
    id: 'shadow_004',
    name: '쇠약의 저주',
    element: 'shadow',
    type: 'spell',
    rarity: 'sr',
    cost: 3,
    effects: [
      {
        type: 'debuff_attack',
        value: 3,
        target: 'all_enemies',
        description: '모든 적 하수인 공격력 -3.',
      },
    ],
    description: '모든 적 하수인의 공격력 -3.',
    imageUrl: '/cards/curse_of_weakness.png',
  },
  {
    id: 'shadow_005',
    name: '공허 사신',
    element: 'shadow',
    type: 'creature',
    rarity: 'ssr',
    cost: 5,
    attack: 5,
    health: 3,
    effects: [
      {
        type: 'damage',
        value: 3,
        target: 'random_enemy',
        description: '무작위 적에게 3 피해.',
      },
      {
        type: 'lifesteal',
        value: 0,
        target: 'self',
        description: '생명력 흡수',
      },
    ],
    description: '생명력 흡수. 등장: 무작위 적에게 3 피해.',
    imageUrl: '/cards/void_reaper.png',
  },
  {
    id: 'shadow_006',
    name: '그림자 군주',
    element: 'shadow',
    type: 'creature',
    rarity: 'ur',
    cost: 8,
    attack: 8,
    health: 5,
    effects: [
      {
        type: 'damage',
        value: 5,
        target: 'enemy',
        description: '적 영웅에게 5 피해.',
      },
      {
        type: 'damage',
        value: 3,
        target: 'self',
        description: '아군 영웅에게 3 피해.',
      },
      {
        type: 'lifesteal',
        value: 0,
        target: 'self',
        description: '생명력 흡수',
      },
    ],
    description: '생명력 흡수. 등장: 적 영웅 5 피해, 아군 영웅 3 피해.',
    imageUrl: '/cards/lord_of_shadows.png',
    flavorText: '어둠을 받아들여라.',
  },
];

// All cards combined
export const allCards: Card[] = [
  ...fireCards,
  ...waterCards,
  ...natureCards,
  ...shadowCards,
];

// Get cards by rarity
export const getCardsByRarity = (rarity: Card['rarity']): Card[] => {
  return allCards.filter(card => card.rarity === rarity);
};

// Get cards by element
export const getCardsByElement = (element: Card['element']): Card[] => {
  return allCards.filter(card => card.element === element);
};

// Get card by ID
export const getCardById = (id: string): Card | undefined => {
  return allCards.find(card => card.id === id);
};

// Theme packs for gacha
export const themePacks = [
  {
    id: 'fire_pack',
    name: '화염의 팩',
    element: 'fire' as const,
    description: '파괴와 힘의 카드',
    color: '#EF4444',
  },
  {
    id: 'water_pack',
    name: '바다의 팩',
    element: 'water' as const,
    description: '지혜와 회복의 카드',
    color: '#3B82F6',
  },
  {
    id: 'nature_pack',
    name: '숲의 팩',
    element: 'nature' as const,
    description: '성장과 균형의 카드',
    color: '#22C55E',
  },
  {
    id: 'shadow_pack',
    name: '심연의 팩',
    element: 'shadow' as const,
    description: '위험과 보상의 카드',
    color: '#8B5CF6',
  },
  {
    id: 'mixed_pack',
    name: '혼돈의 팩',
    element: null,
    description: '모든 속성의 카드',
    color: '#F59E0B',
  },
];
