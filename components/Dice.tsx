
import React from 'react';

interface DiceProps {
  value: number;
  isRolling: boolean;
}

const Dice: React.FC<DiceProps> = ({ value, isRolling }) => {
  const dotPositions: Record<number, number[]> = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8],
  };

  return (
    <div className={`relative w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-xl shadow-inner border-b-4 border-r-4 border-gray-200 transition-transform duration-150 ${isRolling ? 'animate-bounce scale-110' : ''}`}>
      <div className="grid grid-cols-3 grid-rows-3 w-full h-full p-2 gap-1 sm:gap-2">
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} className="flex items-center justify-center">
            {dotPositions[value]?.includes(i) && (
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-gray-800 rounded-full shadow-sm" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Dice;
