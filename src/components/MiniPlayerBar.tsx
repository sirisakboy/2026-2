import React, { useState, useEffect } from 'react';
import { Radio, Play, Pause, SkipForward } from 'lucide-react';
import { radioEngine } from '../data/radioStations';
import { RadioStation } from '../types';

interface MiniPlayerBarProps {
  onOpenScanner: () => void;
}

export const MiniPlayerBar: React.FC<MiniPlayerBarProps> = ({ onOpenScanner }) => {
  const [radioState, setRadioState] = useState(radioEngine.getState());

  useEffect(() => {
    const unsub = radioEngine.subscribe(() => {
      setRadioState(radioEngine.getState());
    });
    return unsub;
  }, []);

  const { currentStation, isPlaying, isBuffering } = radioState;

  const handleNextStation = (e: React.MouseEvent) => {
    e.stopPropagation();
    const curFreq = currentStation.frequencyNum;
    const nextFreq = curFreq + 0.5 > 108.0 ? 87.5 : curFreq + 0.5;
    radioEngine.tuneToFrequency(nextFreq);
  };

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    radioEngine.togglePlayPause();
  };

  return (
    <div
      onClick={onOpenScanner}
      data-testid="mini_player_bar"
      className="fixed bottom-3 left-3 right-3 max-w-lg mx-auto z-40 bg-[#1f2229] border border-[#2e323b] shadow-xl rounded-2xl p-2.5 flex items-center justify-between cursor-pointer hover:border-blue-500/50 transition-all select-none backdrop-blur-md"
    >
      <div className="flex items-center gap-3 overflow-hidden flex-1 mr-2">
        <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center shrink-0 text-blue-400">
          <Radio className={`w-5 h-5 ${isPlaying ? 'animate-pulse text-blue-400' : 'text-gray-400'}`} />
        </div>
        <div className="overflow-hidden">
          <div className="text-sm font-semibold text-white truncate">
            {currentStation.name}
          </div>
          <div className="text-xs text-gray-400 truncate flex items-center gap-1.5">
            <span className="text-blue-400 font-mono font-medium">{currentStation.frequency}</span>
            <span>•</span>
            <span>{currentStation.category}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={handleNextStation}
          title="สถานีถัดไป"
          className="w-8 h-8 rounded-full flex items-center justify-center text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          <SkipForward className="w-4 h-4" />
        </button>

        <button
          onClick={handleTogglePlay}
          data-testid="mini_player_play_btn"
          title={isPlaying ? 'หยุดเล่น' : 'เล่น'}
          className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 transition-all"
        >
          {isBuffering ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
};
