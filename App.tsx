
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Player, GameState } from './types';
import { SHORTCUTS } from './constants';
import { playSound } from './utils/gameLogic';
import Board from './components/Board';
import Dice from './components/Dice';
import Setup from './components/Setup';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('INTRO');
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceValue, setDiceValue] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [moving, setMoving] = useState(false);
  const [lastMoveMsg, setLastMoveMsg] = useState('Welcome!');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const turnLockedRef = useRef(false);

  const handleStartSetup = () => {
    if (soundEnabled) playSound('MOVE');
    setGameState('SETUP');
  };

  const initGame = (selectedPlayers: Player[]) => {
    setPlayers(selectedPlayers);
    setCurrentPlayerIndex(0);
    setGameState('PLAYING');
    setLastMoveMsg('Game started! Ready?');
  };

  const movePlayerStepByStep = async (playerIdx: number, steps: number) => {
    let currentPos = players[playerIdx].position;
    const targetPos = currentPos + steps;

    if (targetPos > 100) {
      setLastMoveMsg(`${players[playerIdx].name} overshot! Stay at ${currentPos}.`);
      return currentPos;
    }

    setMoving(true);
    for (let i = 0; i < steps; i++) {
      currentPos++;
      setPlayers(prev => {
        const next = [...prev];
        next[playerIdx] = { ...next[playerIdx], position: currentPos };
        return next;
      });
      if (soundEnabled) playSound('MOVE');
      await new Promise(r => setTimeout(r, 200));
    }

    // Check for shortcuts
    const shortcut = SHORTCUTS.find(s => s.from === currentPos);
    if (shortcut) {
      setLastMoveMsg(`${players[playerIdx].name} hit a ${shortcut.type === 'SNAKE' ? 'Snake! Oh no!' : 'Ladder! Yay!'}`);
      if (soundEnabled) playSound(shortcut.type);
      await new Promise(r => setTimeout(r, 600));
      currentPos = shortcut.to;
      setPlayers(prev => {
        const next = [...prev];
        next[playerIdx] = { ...next[playerIdx], position: currentPos };
        return next;
      });
    }

    setMoving(false);
    return currentPos;
  };

  const handleRoll = useCallback(async () => {
    if (isRolling || moving || gameState !== 'PLAYING' || turnLockedRef.current) return;

    turnLockedRef.current = true;
    setIsRolling(true);
    if (soundEnabled) playSound('DICE');

    // Dice animation effect
    let finalVal = 1;
    for (let i = 0; i < 10; i++) {
      finalVal = Math.floor(Math.random() * 6) + 1;
      setDiceValue(finalVal);
      await new Promise(r => setTimeout(r, 80));
    }

    setIsRolling(false);
    const player = players[currentPlayerIndex];
    setLastMoveMsg(`${player.name} rolled a ${finalVal}!`);

    const finalPos = await movePlayerStepByStep(currentPlayerIndex, finalVal);

    if (finalPos === 100) {
      if (soundEnabled) playSound('WIN');
      setGameState('WINNER');
      turnLockedRef.current = false;
      return;
    }

    // Next turn
    setCurrentPlayerIndex(prev => (prev + 1) % players.length);
    turnLockedRef.current = false;
  }, [isRolling, moving, gameState, players, currentPlayerIndex, soundEnabled]);

  // Handle AI turns
  useEffect(() => {
    if (gameState === 'PLAYING' && players[currentPlayerIndex]?.isBot && !moving && !isRolling) {
      const timer = setTimeout(() => {
        handleRoll();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [gameState, currentPlayerIndex, players, moving, isRolling, handleRoll]);

  if (gameState === 'INTRO') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-400 to-indigo-600 flex flex-col items-center justify-center p-4">
        <div className="text-center animate-bounce-subtle">
           <div className="relative inline-block mb-4">
              <i className="fa-solid fa-staff-snake text-7xl text-green-400 absolute -left-12 top-0 rotate-12"></i>
              <h1 className="text-6xl sm:text-8xl font-black text-white drop-shadow-lg tracking-tight">
                SNAKES<br/>& LADDERS
              </h1>
              <i className="fa-solid fa-stairs text-7xl text-amber-500 absolute -right-12 bottom-0 -rotate-12"></i>
           </div>
           <p className="text-blue-100 text-xl font-medium mt-4 max-w-md mx-auto">
             A modern digital take on the timeless race between luck and surprise.
           </p>
        </div>
        <button 
          onClick={handleStartSetup}
          className="mt-12 bg-white text-blue-600 hover:bg-blue-50 px-12 py-5 rounded-full text-2xl font-bold shadow-2xl transition-all transform hover:scale-110 active:scale-95 flex items-center gap-3"
        >
          <i className="fa-solid fa-play"></i> Start Adventure
        </button>
      </div>
    );
  }

  if (gameState === 'SETUP') {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center p-4">
        <Setup onStart={initGame} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-blue-50 flex flex-col lg:flex-row p-4 gap-6 items-start justify-center max-w-7xl mx-auto">
      {/* Sidebar UI */}
      <div className="w-full lg:w-72 bg-white p-6 rounded-3xl shadow-xl flex flex-col gap-6 order-2 lg:order-1 self-stretch">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Players</h2>
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)} 
            className={`p-2 rounded-full ${soundEnabled ? 'text-blue-500 bg-blue-50' : 'text-gray-400 bg-gray-100'}`}
          >
            <i className={`fa-solid ${soundEnabled ? 'fa-volume-high' : 'fa-volume-xmark'}`}></i>
          </button>
        </div>
        
        <div className="space-y-3">
          {players.map((p, idx) => (
            <div 
              key={p.id} 
              className={`p-4 rounded-2xl flex items-center gap-3 border-2 transition-all ${idx === currentPlayerIndex ? 'border-blue-500 bg-blue-50 shadow-md scale-105' : 'border-transparent bg-gray-50'}`}
            >
              <div 
                className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-inner ${idx === currentPlayerIndex ? 'ring-4 ring-blue-200' : ''}`}
                style={{ backgroundColor: p.color }}
              >
                {p.isBot ? <i className="fa-solid fa-robot text-xs"></i> : p.name[0]}
              </div>
              <div className="flex-1">
                <div className="font-bold text-gray-800 flex items-center justify-between">
                  <span className="truncate max-w-[100px]">{p.name}</span>
                  <span className="text-xs font-mono bg-white px-2 rounded-lg border">{p.position}</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full mt-1 overflow-hidden">
                  <div 
                    className="h-full transition-all duration-500" 
                    style={{ width: `${p.position}%`, backgroundColor: p.color }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-auto bg-gray-900 text-white p-4 rounded-2xl">
          <div className="text-xs uppercase tracking-widest opacity-50 mb-1">Live Feed</div>
          <div className="text-sm font-medium h-12 flex items-center">
            {lastMoveMsg}
          </div>
        </div>
      </div>

      {/* Board & Main Controls */}
      <div className="flex-1 flex flex-col items-center gap-6 order-1 lg:order-2">
        <Board players={players} />
        
        <div className="w-full max-w-[600px] flex items-center justify-between bg-white p-6 rounded-3xl shadow-xl border-b-4 border-gray-200">
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 uppercase font-bold">Turn</span>
            <span className="text-xl font-bold text-gray-800">{players[currentPlayerIndex]?.name}'s Turn</span>
          </div>

          <div className="flex items-center gap-6">
            <Dice value={diceValue} isRolling={isRolling} />
            <button 
              disabled={isRolling || moving || players[currentPlayerIndex]?.isBot}
              onClick={handleRoll}
              className={`px-8 py-4 rounded-2xl text-white font-bold text-lg shadow-lg transition-all transform active:scale-95 ${isRolling || moving || players[currentPlayerIndex]?.isBot ? 'bg-gray-300 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-1'}`}
            >
              {players[currentPlayerIndex]?.isBot ? 'Thinking...' : 'Roll Dice'}
            </button>
          </div>
        </div>
      </div>

      {/* Win Modal Overlay */}
      {gameState === 'WINNER' && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
           <div className="bg-white rounded-3xl p-10 max-w-sm w-full text-center shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500"></div>
              <div 
                className="w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl shadow-xl"
                style={{ backgroundColor: players[currentPlayerIndex].color }}
              >
                🏆
              </div>
              <h2 className="text-4xl font-black text-gray-900 mb-2">We have a Winner!</h2>
              <p className="text-xl font-bold text-gray-500 mb-8">{players[currentPlayerIndex].name} conquered the board!</p>
              <button 
                onClick={() => setGameState('INTRO')}
                className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl hover:bg-blue-700 transition-all text-xl"
              >
                Play Again
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;
