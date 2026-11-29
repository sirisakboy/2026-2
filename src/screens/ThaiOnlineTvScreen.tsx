import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft as ArrowBack, Tv, Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, Search, Sparkles } from 'lucide-react';
import Hls from 'hls.js';
import { TvChannel } from '../types';
import { INITIAL_TV_CHANNELS } from '../data/tvChannels';

interface ThaiOnlineTvScreenProps {
  onBack: () => void;
}

export const ThaiOnlineTvScreen: React.FC<ThaiOnlineTvScreenProps> = ({ onBack }) => {
  const [channels, setChannels] = useState<TvChannel[]>(INITIAL_TV_CHANNELS);
  const [currentChannel, setCurrentChannel] = useState<TvChannel>(INITIAL_TV_CHANNELS[0]);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [streamError, setStreamError] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const categories = ['ทั้งหมด', 'ข่าวสาร & สาระ', 'บันเทิง & วาไรตี้', 'ละคร & บันเทิง', 'ภาพยนตร์ & ซีรีส์', 'การศึกษา & รัฐสภา'];

  useEffect(() => {
    loadStream(currentChannel.streamUrl);
    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [currentChannel]);

  const loadStream = (url: string) => {
    setStreamError(false);
    const video = videoRef.current;
    if (!video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });
      hlsRef.current = hls;
      hls.loadSource(url);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => setIsPlaying(false));
        setIsPlaying(true);
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          if (currentChannel.backupStreamUrl && url !== currentChannel.backupStreamUrl) {
            loadStream(currentChannel.backupStreamUrl);
          } else {
            setStreamError(true);
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Safari / iOS native HLS
      video.src = url;
      video.addEventListener('loadedmetadata', () => {
        video.play().catch(() => setIsPlaying(false));
      });
      video.addEventListener('error', () => {
        if (currentChannel.backupStreamUrl && url !== currentChannel.backupStreamUrl) {
          loadStream(currentChannel.backupStreamUrl);
        } else {
          setStreamError(true);
        }
      });
    }
  };

  const handleTogglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.requestFullscreen) {
      video.requestFullscreen();
    }
  };

  const filteredChannels = channels.filter(ch => {
    const matchesCat = selectedCategory === 'ทั้งหมด' || ch.category.includes(selectedCategory);
    const matchesSearch = ch.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ch.channelNumber.includes(searchQuery);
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
              <Tv className="w-4 h-4 text-blue-400" />
              <span>ทีวีออนไลน์ประเทศไทย (Thai Online TV)</span>
            </h1>
            <p className="text-xs text-gray-400">
              รับชมถ่ายทอดสดช่องดิจิทัลทีวีไทย 24 ชม.
            </p>
          </div>
        </div>
      </div>

      {/* Video Player Box */}
      <div className="relative rounded-2xl overflow-hidden bg-black border border-[#2b303c] shadow-2xl aspect-video flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          className="w-full h-full object-contain"
        />

        {streamError && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-4 text-center space-y-2">
            <Tv className="w-8 h-8 text-gray-500" />
            <div className="text-sm font-bold text-white">สัญญาณสตรีมช่องนี้กำลังออฟไลน์ชั่วคราว</div>
            <p className="text-xs text-gray-400">กรุณาเลือกช่องอื่นๆ จากรายการด้านล่าง</p>
            <button
              onClick={() => loadStream(currentChannel.streamUrl)}
              className="mt-2 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>ลองเชื่อมต่อใหม่</span>
            </button>
          </div>
        )}

        {/* Video Overlay Info */}
        <div className="absolute top-3 left-3 flex items-center gap-2 z-10 pointer-events-none">
          <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-bold tracking-wider animate-pulse">
            LIVE
          </span>
          <span className="px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-sm text-white text-[11px] font-bold">
            {currentChannel.name}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-blue-600/80 backdrop-blur-sm text-white text-[10px] font-mono">
            {currentChannel.quality || 'HD'}
          </span>
        </div>

        {/* Custom Player Controls Bar */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={handleTogglePlay}
              className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            >
              {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            </button>

            <button
              onClick={handleToggleMute}
              className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleFullscreen}
              className="p-1.5 rounded-full hover:bg-white/20 text-white transition-colors"
            >
              <Maximize className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Current Channel Info Card */}
      <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-1">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-blue-600 text-white font-mono text-xs">
              ช่อง {currentChannel.channelNumber}
            </span>
            <span>{currentChannel.name}</span>
          </h2>
          <span className="text-xs text-blue-400 font-semibold">{currentChannel.category}</span>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed pt-1">
          {currentChannel.description}
        </p>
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

      {/* Channel Grid / List */}
      <div className="space-y-2">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
          ช่องดิจิทัลทีวีประเทศไทย ({filteredChannels.length} ช่อง)
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          {filteredChannels.map((channel) => {
            const isSelected = currentChannel.id === channel.id;
            return (
              <div
                key={channel.id}
                onClick={() => setCurrentChannel(channel)}
                className={`p-3 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-blue-950/40 border-blue-500 shadow-md'
                    : 'bg-[#1c1f26] border-[#2b303c] hover:border-[#3c4250]'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="w-6 h-6 rounded-lg bg-black/40 flex items-center justify-center font-mono font-bold text-xs text-white">
                    {channel.channelNumber}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">{channel.quality}</span>
                </div>
                <div>
                  <div className={`font-bold text-xs truncate ${isSelected ? 'text-blue-400' : 'text-white'}`}>
                    {channel.name}
                  </div>
                  <div className="text-[10px] text-gray-400 truncate mt-0.5">
                    {channel.category}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
