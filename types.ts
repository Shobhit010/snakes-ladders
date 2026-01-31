
export interface Player {
  id: string;
  name: string;
  color: string;
  position: number; // 0 to 100
  isBot: boolean;
}

export type GameState = 'INTRO' | 'SETUP' | 'PLAYING' | 'WINNER';

export interface Shortcut {
  from: number;
  to: number;
  type: 'SNAKE' | 'LADDER';
}
