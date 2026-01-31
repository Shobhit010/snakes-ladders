
import { BOARD_SIZE } from '../constants';

/**
 * Converts a square number (1-100) to grid coordinates (0-9, 0-9)
 * following a classic zig-zag pattern starting from bottom-left.
 */
export const getCoordinates = (pos: number): { x: number; y: number } => {
  if (pos === 0) return { x: 0, y: 9 }; // Starting area
  
  const zeroBased = pos - 1;
  const rowFromBottom = Math.floor(zeroBased / BOARD_SIZE);
  const colInRow = zeroBased % BOARD_SIZE;
  
  // y: 0 is top, 9 is bottom
  const y = (BOARD_SIZE - 1) - rowFromBottom;
  
  // x: zig-zag logic
  let x = colInRow;
  if (rowFromBottom % 2 !== 0) {
    x = (BOARD_SIZE - 1) - colInRow;
  }
  
  return { x, y };
};

/**
 * Play a sound using the Web Audio API synthesizer.
 */
export const playSound = (type: 'DICE' | 'SNAKE' | 'LADDER' | 'WIN' | 'MOVE') => {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  const now = ctx.currentTime;

  switch (type) {
    case 'MOVE':
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
      break;
    case 'DICE':
      osc.type = 'square';
      osc.frequency.setValueAtTime(150, now);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
      break;
    case 'SNAKE':
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(400, now);
      osc.frequency.linearRampToValueAtTime(100, now + 0.5);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
      break;
    case 'LADDER':
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(200, now);
      osc.frequency.linearRampToValueAtTime(600, now + 0.5);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now);
      osc.stop(now + 0.5);
      break;
    case 'WIN':
      [440, 554, 659, 880].forEach((freq, i) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        o.type = 'sine';
        o.frequency.setValueAtTime(freq, now + (i * 0.1));
        g.gain.setValueAtTime(0.1, now + (i * 0.1));
        g.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.1) + 0.5);
        o.start(now + (i * 0.1));
        o.stop(now + (i * 0.1) + 0.5);
      });
      break;
  }
};
