import React, { useState } from 'react';
import { ArrowLeft as ArrowBack, RefreshCw, ExternalLink, Film, Play, ShieldCheck } from 'lucide-react';

interface MovieOnlineScreenProps {
  onBack: () => void;
}

export const MovieOnlineScreen: React.FC<MovieOnlineScreenProps> = ({ onBack }) => {
  const url = 'https://movie911hd.com/';
  const [iframeKey, setIframeKey] = useState(0);

  const handleRefresh = () => {
    setIframeKey(prev => prev + 1);
  };

  const handleOpenExternal = () => {
    window.open(url, '_blank');
  };

  return (
    <div className="flex flex-col h-full bg-[#121316] text-[#e2e2e6]">
      {/* Top Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#1c1f26] border-b border-[#2b303c] shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
          >
            <ArrowBack className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-sm font-bold text-white flex items-center gap-2">
              <Film className="w-4 h-4 text-blue-400" />
              <span>Movie911HD หนังออนไลน์</span>
            </h1>
            <p className="text-[11px] text-gray-400 font-mono truncate max-w-xs">{url}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleRefresh}
            title="รีโหลด"
            className="p-2 rounded-lg text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={handleOpenExternal}
            title="เปิดในแท็บใหม่"
            className="p-2 rounded-lg text-blue-400 hover:bg-blue-600/20 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Embedded Web View */}
      <div className="flex-1 relative bg-black flex flex-col items-center justify-center">
        <iframe
          key={iframeKey}
          src={url}
          title="Movie911HD หนังออนไลน์"
          className="w-full h-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        />

        {/* Fallback prompt if site blocks iframe embedding via X-Frame-Options */}
        <div className="absolute bottom-6 bg-[#1c1f26]/90 border border-[#2b303c] backdrop-blur-md rounded-2xl p-4 max-w-sm mx-auto shadow-2xl text-center space-y-2 pointer-events-auto">
          <div className="text-xs text-gray-200">
            หากหน้าเว็บไม่แสดงผลเนื่องจากนโยบายความปลอดภัยของเบราว์เซอร์
          </div>
          <button
            onClick={handleOpenExternal}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 mx-auto shadow-md"
          >
            <ExternalLink className="w-4 h-4" />
            <span>เปิดเว็บไซต์ Movie911HD ทันที</span>
          </button>
        </div>
      </div>
    </div>
  );
};
