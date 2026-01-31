
import { Shortcut } from './types';

export const SHORTCUTS: Shortcut[] = [
  // Ladders (Up)
  { from: 2, to: 38, type: 'LADDER' },
  { from: 4, to: 14, type: 'LADDER' },
  { from: 9, to: 31, type: 'LADDER' },
  { from: 33, to: 85, type: 'LADDER' },
  { from: 52, to: 88, type: 'LADDER' },
  { from: 80, to: 99, type: 'LADDER' },
  // Snakes (Down)
  { from: 98, to: 7, type: 'SNAKE' },
  { from: 92, to: 35, type: 'SNAKE' },
  { from: 73, to: 53, type: 'SNAKE' },
  { from: 64, to: 60, type: 'SNAKE' },
  { from: 46, to: 25, type: 'SNAKE' },
  { from: 36, to: 14, type: 'SNAKE' },
  { from: 16, to: 6, type: 'SNAKE' },
];

export const PLAYER_COLORS = [
  '#ef4444', // Red 500
  '#3b82f6', // Blue 500
  '#10b981', // Emerald 500
  '#f59e0b', // Amber 500
];

export const BOARD_SIZE = 10;
