
import React, { useMemo } from 'react';
import { SHORTCUTS, BOARD_SIZE } from '../constants';
import { Player } from '../types';
import { getCoordinates } from '../utils/gameLogic';

interface BoardProps {
  players: Player[];
}

const Board: React.FC<BoardProps> = ({ players }) => {
  const cells = useMemo(() => {
    const arr = [];
    for (let i = 100; i >= 1; i--) {
      arr.push(i);
    }
    // Note: We'll render them in order and the parent will be a grid
    // But since the board is 1-100 zig-zag, we calculate the pos based on visual index.
    return Array.from({ length: 100 }, (_, i) => 100 - i);
  }, []);

  return (
    <div className="relative w-full max-w-[600px] aspect-square bg-white border-8 border-amber-800 rounded-xl shadow-2xl overflow-hidden">
      {/* Grid Squares */}
      <div className="board-grid h-full w-full">
        {Array.from({ length: 100 }).map((_, i) => {
          const row = Math.floor(i / 10);
          const col = i % 10;
          
          // Determine the logical square number based on visual position
          // Row 0 is top (Squares 91-100)
          const rowFromBottom = 9 - row;
          const isRowOdd = rowFromBottom % 2 !== 0;
          const logicalCol = isRowOdd ? (9 - col) : col;
          const number = (rowFromBottom * 10) + logicalCol + 1;
          
          const isEvenSquare = (Math.floor((number - 1) / 10) + number) % 2 === 0;

          return (
            <div 
              key={i} 
              className={`flex items-start justify-start p-1 border border-black/5 text-[10px] sm:text-xs font-bold ${isEvenSquare ? 'bg-orange-50' : 'bg-orange-100'}`}
            >
              <span className="opacity-40">{number}</span>
            </div>
          );
        })}
      </div>

      {/* Shortcuts (Snakes & Ladders) Overlay */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="ladderGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: '#92400e', stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: '#78350f', stopOpacity: 1 }} />
          </linearGradient>
          <marker id="snakeHead" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
            <circle cx="5" cy="5" r="3" fill="#15803d" />
          </marker>
        </defs>
        {SHORTCUTS.map((s, idx) => {
          const startCoords = getCoordinates(s.from);
          const endCoords = getCoordinates(s.to);
          
          // Map 0-9 to 0-100 SVG space (centering in cells)
          const x1 = startCoords.x * 10 + 5;
          const y1 = startCoords.y * 10 + 5;
          const x2 = endCoords.x * 10 + 5;
          const y2 = endCoords.y * 10 + 5;

          if (s.type === 'LADDER') {
            return (
              <g key={idx}>
                {/* Visual Ladder Rails */}
                <line x1={x1 - 1.5} y1={y1} x2={x2 - 1.5} y2={y2} stroke="url(#ladderGrad)" strokeWidth="1.5" />
                <line x1={x1 + 1.5} y1={y1} x2={x2 + 1.5} y2={y2} stroke="url(#ladderGrad)" strokeWidth="1.5" />
                {/* Rungs */}
                {Array.from({ length: 5 }).map((_, rIdx) => {
                   const t = (rIdx + 1) / 6;
                   const rx1 = x1 + (x2 - x1) * t;
                   const ry1 = y1 + (y2 - y1) * t;
                   return (
                     <line 
                        key={rIdx} 
                        x1={rx1 - 2} y1={ry1} x2={rx1 + 2} y2={ry1} 
                        stroke="#78350f" strokeWidth="0.8" 
                     />
                   );
                })}
              </g>
            );
          } else {
            return (
              <path 
                key={idx} 
                d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 + 5} ${(y1 + y2) / 2} ${x2} ${y2}`} 
                fill="none" 
                stroke="#15803d" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
                markerStart="url(#snakeHead)"
                opacity="0.8"
              />
            );
          }
        })}
      </svg>

      {/* Tokens */}
      {players.map((p, idx) => {
        const coords = getCoordinates(p.position);
        
        // Offset logic for multiple players on same square
        const playersAtSamePos = players.filter(pl => pl.position === p.position);
        const playerIndexAtPos = playersAtSamePos.findIndex(pl => pl.id === p.id);
        const offsetX = (playerIndexAtPos - (playersAtSamePos.length - 1) / 2) * 2;
        const offsetY = (playerIndexAtPos - (playersAtSamePos.length - 1) / 2) * 1;

        return (
          <div
            key={p.id}
            className="absolute transition-all duration-500 ease-in-out z-10"
            style={{
              left: `${coords.x * 10 + 5 + offsetX}%`,
              top: `${coords.y * 10 + 5 + offsetY}%`,
              transform: 'translate(-50%, -50%)',
            }}
          >
            <div 
              className="w-4 h-4 sm:w-6 sm:h-6 rounded-full border-2 border-white shadow-lg animate-bounce-subtle"
              style={{ backgroundColor: p.color }}
            >
              <div className="w-full h-full flex items-center justify-center text-[8px] sm:text-[10px] text-white font-bold pointer-events-none">
                {p.name[0].toUpperCase()}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Board;
