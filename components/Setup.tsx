
import React, { useState } from 'react';
import { PLAYER_COLORS } from '../constants';
import { Player } from '../types';

interface SetupProps {
  onStart: (players: Player[]) => void;
}

const Setup: React.FC<SetupProps> = ({ onStart }) => {
  const [playerCount, setPlayerCount] = useState(2);
  const [playerNames, setPlayerNames] = useState<string[]>(['Player 1', 'AI Player', 'Player 3', 'Player 4']);
  const [isBotMap, setIsBotMap] = useState<boolean[]>([false, true, false, false]);

  const handleStart = () => {
    const players: Player[] = Array.from({ length: playerCount }).map((_, i) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: playerNames[i] || `Player ${i + 1}`,
      color: PLAYER_COLORS[i],
      position: 0,
      isBot: isBotMap[i],
    }));
    onStart(players);
  };

  return (
    <div className="bg-white p-6 sm:p-10 rounded-3xl shadow-2xl max-w-lg w-full">
      <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Setup Game</h2>
      
      <div className="mb-8">
        <label className="block text-gray-600 font-semibold mb-2">Number of Players</label>
        <div className="flex gap-4">
          {[1, 2, 3, 4].map((num) => (
            <button
              key={num}
              onClick={() => {
                setPlayerCount(num);
                // In single player, enforce one human and one AI for a real race
                if (num === 1) {
                    setPlayerCount(2);
                    setIsBotMap([false, true, false, false]);
                    setPlayerNames(prev => ['You', 'AI Master', ...prev.slice(2)]);
                }
              }}
              className={`flex-1 py-3 rounded-xl font-bold transition-all ${playerCount === num || (num === 1 && playerCount === 2 && isBotMap[1]) ? 'bg-blue-500 text-white shadow-lg scale-105' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
            >
              {num === 1 ? 'Solo' : num}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4 mb-8 max-h-[300px] overflow-y-auto pr-2">
        {Array.from({ length: playerCount }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl">
            <div className="w-8 h-8 rounded-full shadow-inner" style={{ backgroundColor: PLAYER_COLORS[i] }} />
            <input
              type="text"
              value={playerNames[i]}
              onChange={(e) => {
                const newNames = [...playerNames];
                newNames[i] = e.target.value;
                setPlayerNames(newNames);
              }}
              placeholder={`Player ${i + 1} Name`}
              className="flex-1 bg-transparent border-b-2 border-gray-200 focus:border-blue-500 outline-none px-2 py-1"
            />
            {i > 0 && (
              <label className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer">
                <input 
                    type="checkbox" 
                    checked={isBotMap[i]} 
                    onChange={(e) => {
                        const newBots = [...isBotMap];
                        newBots[i] = e.target.checked;
                        setIsBotMap(newBots);
                        if (e.target.checked && playerNames[i].includes('Player')) {
                             const newNames = [...playerNames];
                             newNames[i] = 'AI Player';
                             setPlayerNames(newNames);
                        }
                    }} 
                />
                AI?
              </label>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={handleStart}
        className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-2xl shadow-lg transition-transform hover:scale-[1.02] active:scale-95 text-xl"
      >
        Let's Play!
      </button>
    </div>
  );
};

export default Setup;
