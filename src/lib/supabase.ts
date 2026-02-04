import { createClient } from '@supabase/supabase-js';

// For guest mode, we use anonymous Supabase for realtime only
// No database tables needed - all game state is in memory
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

// Channel types for type safety
export type GameChannelEvents = {
  game_action: {
    type: 'play_card' | 'attack' | 'end_turn' | 'surrender' | 'use_effect';
    playerId: string;
    data?: Record<string, unknown>;
  };
  game_state: {
    state: Record<string, unknown>;
  };
  player_ready: {
    playerId: string;
  };
};

export type MatchmakingChannelEvents = {
  player_joined: {
    playerId: string;
    playerName: string;
    deckSize: number;
  };
  match_found: {
    gameId: string;
    player1Id: string;
    player2Id: string;
  };
  player_left: {
    playerId: string;
  };
};
