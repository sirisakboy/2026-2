import React, { useState, useEffect } from 'react';
import {
  ArrowLeft as ArrowBack,
  Radio,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Radar,
  Heart,
  Bluetooth,
  Speaker,
  SkipBack,
  SkipForward,
  Search,
  CheckCircle2
} from 'lucide-react';
import { RadioStation, AudioOutputMode } from '../types';
import { INITIAL_RADIO_STATIONS, radioEngine } from '../data/radioStations';

interface ThaiRadioScannerScreenProps {
  onBack: () => void;
}

export const ThaiRadioScannerScreen: React.FC<ThaiRadioScannerScreenProps> = ({ onBack }) => {
  const [stations, setStations] = useState<RadioStation[]>(INITIAL_RADIO_STATIONS);
  const [radioState, setRadioState] = useState(radioEngine.getState());
  const [outputMode, setOutputMode] = useState<AudioOutputMode>('SPEAKER');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanLogMessage, setScanLogMessage] = useState('พร้อมรับฟังวิทยุออนไลน์ 24 ชม.');

  useEffect(() => {
    const unsub = radioEngine.subscribe(() => {
      setRadioState(radioEngine.getState());
    });
    return unsub;
  }, []);

  const { currentStation, isPlaying, isBuffering, volume } = radioState;

  const categories = ['ทั้งหมด', 'คลื่นโปรด', 'เพลงไทย & สากล', 'เพลงลูกทุ่ง & เพื่อชีวิต', 'ข่าว & สาระความรู้', 'จราจร & ช่วยเหลือฉุกเฉิน'];

  const toggleBookmark = (id: string) => {
    if (bookmarkedIds.includes(id)) {
      setBookmarkedIds(bookmarkedIds.filter(i => i !== id));
    } else {
      setBookmarkedIds([...bookmarkedIds, id]);
    }
  };

  const handleScanFrequencies = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);
    setScanLogMessage('กำลังเชื่อมต่อสแกนคลื่นความถี่ 87.5 - 108.0 MHz...');

    let step = 0;
    const totalSteps = 25;
    const interval = setInterval(() => {
      step++;
      const progress = step / totalSteps;
      setScanProgress(progress);
      const curFreq = 87.5 + (step * (108.0 - 87.5) / totalSteps);
      setScanLogMessage(`📡 กำลังสแกนสัญญาณ ${curFreq.toFixed(1)} MHz...`);

      if (step >= totalSteps) {
        clearInterval(interval);
        setIsScanning(false);
        setScanProgress(1);
        setScanLogMessage(`✅ สแกนสำเร็จ! สัญญาณสดพร้อมใช้งานทั้งหมด ${stations.length} สถานี`);
      }
    }, 60);
  };

  const handleFineTune = (delta: number) => {
    const newFreq = Math.min(108.0, Math.max(87.5, currentStation.frequencyNum + delta));
    radioEngine.tuneToFrequency(newFreq, stations);
  };

  const filteredStations = stations.filter(st => {
    if (selectedCategory === 'คลื่นโปรด') {
      return bookmarkedIds.includes(st.id);
    }
    const matchesCat = selectedCategory === 'ทั้งหมด' || st.category.includes(selectedCategory);
    const matchesSearch = st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          st.frequency.includes(searchQuery);
    return matchesCat && matchesSearch;
  });

  return (
    <div className="min-h-full pb-28 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between py-2 border-b border-[#2b303c]">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
          >
            <ArrowBack className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-base font-bold text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-blue-400" />
              <span>วิทยุออนไลน์ประเทศไทย (Thai FM Radio)</span>
            </h1>
            <p className="text-xs text-gray-400">
              สตรีมมิ่งสดทั่วไทย ไม่ต้องเสียบหูฟังเป็นเสาอากาศ 24 ชม.
            </p>
          </div>
        </div>

        <button
          onClick={handleScanFrequencies}
          disabled={isScanning}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-semibold shadow-md transition-all"
        >
          <Radar className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
          <span>{isScanning ? 'กำลังสแกน...' : 'สแกนคลื่น'}</span>
        </button>
      </div>

      {/* Big Digital Tuner Display */}
      <div className="bg-gradient-to-br from-[#1c2230] via-[#161a24] to-[#12141a] border border-blue-900/40 rounded-3xl p-6 text-center space-y-4 shadow-xl">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`} />
            <strong className="text-white">{isPlaying ? 'LIVE BROADCAST' : 'STANDBY'}</strong>
          </span>
          <span className="font-mono text-blue-400">Signal: {currentStation.signalStrength || 95}%</span>
        </div>

        {/* Digital Frequency Readout */}
        <div className="py-2">
          <div className="text-5xl font-extrabold text-white font-mono tracking-wider drop-shadow-md">
            {currentStation.frequencyNum.toFixed(1)}
            <span className="text-xl text-blue-400 font-sans ml-2 font-semibold">MHz</span>
          </div>
          <div className="text-sm font-bold text-gray-200 mt-2 truncate">
            {currentStation.name}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">
            {currentStation.category} • {currentStation.province}
          </div>
        </div>

        {/* Frequency Slider */}
        <div className="space-y-1 pt-2">
          <input
            type="range"
            min="87.5"
            max="108.0"
            step="0.1"
            value={currentStation.frequencyNum}
            onChange={(e) => radioEngine.tuneToFrequency(parseFloat(e.target.value), stations)}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-gray-400 font-mono">
            <span>87.5 MHz</span>
            <span>98.0 MHz</span>
            <span>108.0 MHz</span>
          </div>
        </div>

        {/* Fine-Tuning & Main Playback Controls */}
        <div className="flex items-center justify-center gap-4 pt-2">
          <button
            onClick={() => handleFineTune(-0.1)}
            title="ลดคลื่น 0.1 MHz"
            className="w-10 h-10 rounded-full bg-[#202532] hover:bg-white/10 text-gray-200 flex items-center justify-center transition-colors font-mono text-xs font-bold"
          >
            -0.1
          </button>

          <button
            onClick={() => {
              const curIndex = stations.findIndex(s => s.id === currentStation.id);
              const prevIndex = (curIndex - 1 + stations.length) % stations.length;
              radioEngine.playStation(stations[prevIndex]);
            }}
            title="สถานีก่อนหน้า"
            className="w-10 h-10 rounded-full bg-[#202532] hover:bg-white/10 text-gray-200 flex items-center justify-center transition-colors"
          >
            <SkipBack className="w-5 h-5" />
          </button>

          <button
            onClick={() => radioEngine.togglePlayPause()}
            className="w-16 h-16 rounded-full bg-blue-600 hover:bg-blue-500 active:scale-95 text-white flex items-center justify-center shadow-xl shadow-blue-600/40 transition-all"
          >
            {isBuffering ? (
              <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-8 h-8 fill-current" />
            ) : (
              <Play className="w-8 h-8 fill-current ml-1" />
            )}
          </button>

          <button
            onClick={() => {
              const curIndex = stations.findIndex(s => s.id === currentStation.id);
              const nextIndex = (curIndex + 1) % stations.length;
              radioEngine.playStation(stations[nextIndex]);
            }}
            title="สถานีถัดไป"
            className="w-10 h-10 rounded-full bg-[#202532] hover:bg-white/10 text-gray-200 flex items-center justify-center transition-colors"
          >
            <SkipForward className="w-5 h-5" />
          </button>

          <button
            onClick={() => handleFineTune(0.1)}
            title="เพิ่มคลื่น 0.1 MHz"
            className="w-10 h-10 rounded-full bg-[#202532] hover:bg-white/10 text-gray-200 flex items-center justify-center transition-colors font-mono text-xs font-bold"
          >
            +0.1
          </button>
        </div>

        {/* Volume & Audio Mode */}
        <div className="flex items-center justify-between gap-4 pt-3 border-t border-white/5 text-xs">
          <div className="flex items-center gap-2 flex-1 max-w-xs">
            {volume === 0 ? (
              <VolumeX className="w-4 h-4 text-gray-400 shrink-0" />
            ) : (
              <Volume2 className="w-4 h-4 text-blue-400 shrink-0" />
            )}
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => radioEngine.setVolume(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-700 rounded-lg cursor-pointer"
            />
            <span className="font-mono text-[11px] text-gray-400 w-8 text-right">
              {Math.round(volume * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-1 bg-black/40 rounded-xl p-1 border border-white/5">
            <button
              onClick={() => setOutputMode('SPEAKER')}
              className={`p-1.5 rounded-lg transition-colors ${
                outputMode === 'SPEAKER' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
              title="ลำโพงตัวเครื่อง"
            >
              <Speaker className="w-4 h-4" />
            </button>
            <button
              onClick={() => setOutputMode('BLUETOOTH_WIRELESS')}
              className={`p-1.5 rounded-lg transition-colors ${
                outputMode === 'BLUETOOTH_WIRELESS' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
              title="บลูทูธ / ไร้สาย"
            >
              <Bluetooth className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scan Log Bar */}
        <div className="text-[11px] text-gray-400 bg-black/30 rounded-xl py-1.5 px-3 truncate">
          {scanLogMessage}
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-full whitespace-nowrap font-medium transition-colors shrink-0 ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-[#1c1f26] text-gray-400 hover:text-white border border-[#2b303c]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Station List */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
          รายการสถานีวิทยุ ({filteredStations.length} สถานี)
        </h3>

        {filteredStations.map((station) => {
          const isCurrent = currentStation.id === station.id;
          const isFav = bookmarkedIds.includes(station.id);
          return (
            <div
              key={station.id}
              onClick={() => radioEngine.playStation(station)}
              className={`p-3.5 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                isCurrent
                  ? 'bg-blue-950/40 border-blue-600 shadow-md'
                  : 'bg-[#1c1f26] border-[#2b303c] hover:border-[#3e4555]'
              }`}
            >
              <div className="flex items-center gap-3 overflow-hidden mr-2">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 ${
                    isCurrent ? 'bg-blue-600 text-white' : 'bg-[#242833] text-gray-300'
                  }`}
                >
                  {isCurrent && isPlaying ? (
                    <Radio className="w-5 h-5 animate-pulse text-white" />
                  ) : (
                    station.frequencyNum.toFixed(0)
                  )}
                </div>

                <div className="overflow-hidden">
                  <div className={`font-bold text-sm truncate ${isCurrent ? 'text-blue-400' : 'text-white'}`}>
                    {station.name}
                  </div>
                  <div className="text-xs text-gray-400 truncate">
                    <span className="font-mono text-gray-300">{station.frequency}</span> • {station.category}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => toggleBookmark(station.id)}
                  className="p-2 rounded-full hover:bg-white/10 text-gray-400 hover:text-pink-400 transition-colors"
                >
                  <Heart className={`w-4 h-4 ${isFav ? 'fill-pink-500 text-pink-500' : ''}`} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
