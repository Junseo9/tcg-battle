# TCG Battle - 웹 기반 트레이딩 카드 게임

Next.js 16으로 제작된 웹 기반 TCG(Trading Card Game)입니다.

## 🎮 주요 기능

### 🎴 가챠 시스템
- 5종류의 테마팩 (Fire, Water, Nature, Shadow, Chaos)
- 4단계 희귀도 (Common 60%, Rare 25%, Epic 12%, Legendary 3%)
- 천장 시스템: 50회 뽑기 후 Epic 이상 보장
- 싱글 뽑기 (100 💎) / 10연차 (900 💎)
- 화려한 카드 공개 애니메이션

### 📚 카드 컬렉션
- 24종 카드 (4개 속성 × 6장)
- 카드 필터링 및 검색
- 상세 카드 정보 보기
- 수집 현황 통계

### 🃏 덱 빌딩
- 최소 10장, 최대 20장
- 같은 카드 최대 2장까지
- 여러 덱 생성 및 관리
- 실시간 덱 통계

### ⚔️ 1대1 배틀
- 실시간 턴제 배틀
- 60초 턴 타이머
- 마나 시스템 (턴마다 1씩 증가, 최대 10)
- AI 대전 지원

## 🌟 카드 속성

| 속성 | 아이콘 | 특징 |
|------|--------|------|
| Fire | 🔥 | 높은 공격력, 직접 데미지 |
| Water | 💧 | 힐, 드로우, 방어 |
| Nature | 🌿 | 버프, 균형잡힌 스탯 |
| Shadow | 🌑 | 고위험 고보상, 흡혈 |

## 🚀 시작하기

### 1. 의존성 설치
```bash
npm install
```

### 2. 개발 서버 실행
```bash
npm run dev
```

### 3. 브라우저에서 접속
```
http://localhost:3000
```

## 📦 Vercel 배포

### 방법 1: Vercel CLI
```bash
npm i -g vercel
vercel
```

### 방법 2: GitHub 연동
1. GitHub에 레포지토리 푸시
2. [Vercel Dashboard](https://vercel.com)에서 Import
3. 자동 배포

### 환경 변수 (선택사항)
실시간 멀티플레이어를 위해 Supabase 설정:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

> 💡 Supabase 설정 없이도 AI 대전은 정상 작동합니다!

## 🛠️ 기술 스택

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animation**: Framer Motion
- **State**: Zustand (with persist)
- **Realtime**: Supabase
- **Deploy**: Vercel

## 🎯 게임 플레이 방법

1. **가챠에서 카드 수집**: 💎을 사용해 팩을 열어 카드를 모으세요
2. **덱 구성**: 최소 10장의 카드로 덱을 만드세요
3. **배틀 시작**: 덱을 선택하고 매칭을 시작하세요
4. **승리 조건**: 상대 영웅의 체력을 0으로 만들면 승리!

## 📋 배틀 규칙

- 각 플레이어는 30 HP로 시작
- 턴마다 카드 1장 드로우
- 마나는 턴마다 1씩 증가 (최대 10)
- 크리쳐는 소환된 다음 턴부터 공격 가능
- 도발(Taunt)이 있는 크리쳐는 우선 공격 대상

## 📁 프로젝트 구조

```
src/
├── app/           # Next.js App Router 페이지
│   ├── page.tsx          # 홈
│   ├── gacha/            # 가챠 페이지
│   ├── collection/       # 컬렉션 페이지
│   ├── deck/             # 덱 빌더 페이지
│   └── battle/           # 배틀 페이지
├── components/    # React 컴포넌트
│   ├── battle/    # 배틀 관련
│   ├── card/      # 카드 컴포넌트
│   ├── deck/      # 덱 빌더
│   ├── gacha/     # 가챠 시스템
│   └── ui/        # 공통 UI
├── data/          # 카드 데이터 (24종)
├── lib/           # 유틸리티, Supabase 클라이언트
├── stores/        # Zustand 상태 관리
│   ├── gameStore.ts      # 게임 상태
│   ├── collectionStore.ts # 컬렉션/가챠
│   └── deckStore.ts      # 덱 관리
└── types/         # TypeScript 타입 정의
```

## 📝 라이선스

MIT License

---

Made with ❤️ using Next.js & Framer Motion
