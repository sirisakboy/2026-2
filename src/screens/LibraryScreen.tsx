import React, { useState } from 'react';
import { ArrowLeft as ArrowBack, ExternalLink, Zap, ZoomIn, X, BookOpen } from 'lucide-react';
import { TechnicalDiagramItem } from '../types';
import { TECHNICAL_DIAGRAMS } from '../data/diagrams';

interface LibraryScreenProps {
  onBack: () => void;
}

export const LibraryScreen: React.FC<LibraryScreenProps> = ({ onBack }) => {
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [viewingDiagram, setViewingDiagram] = useState<TechnicalDiagramItem | null>(null);

  const categories = ['ทั้งหมด', 'MotorIndy ไดอะแกรม', 'CDI Pinout', 'แผ่นชาร์จไฟ'];

  const filtered = selectedCategory === 'ทั้งหมด'
    ? TECHNICAL_DIAGRAMS
    : TECHNICAL_DIAGRAMS.filter(d => d.category === selectedCategory);

  const openMotorindyPage = () => {
    window.open('https://facebook.com/motorindy', '_blank');
  };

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
              <Zap className="w-4 h-4 text-blue-400" />
              <span>คลังไดอะแกรม & วงจรไฟฟ้าช่าง</span>
            </h1>
            <p className="text-xs text-gray-400">
              รวมไดอะแกรมจาก MotorIndy & วงจร OEM
            </p>
          </div>
        </div>

        <button
          onClick={openMotorindyPage}
          title="เปิดเพจ MotorIndy Facebook"
          className="p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-500/30 transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
        </button>
      </div>

      {/* MotorIndy Credit Banner */}
      <div
        onClick={openMotorindyPage}
        className="bg-gradient-to-r from-blue-900/40 via-indigo-900/40 to-blue-950/40 border border-blue-500/40 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-blue-400 transition-all shadow-md"
      >
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md shrink-0">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">ไดอะแกรม & เคล็ดลับจากเพจ MotorIndy</h2>
            <p className="text-xs text-blue-200 line-clamp-1 mt-0.5">
              ความรู้ทางเทคนิค Blow-by Gas, ระบบไฟ & สายไฟ ECU (fb.com/motorindy)
            </p>
          </div>
        </div>
        <ExternalLink className="w-5 h-5 text-blue-400 shrink-0 ml-2" />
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

      {/* Diagram Cards List */}
      <div className="space-y-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => setViewingDiagram(item)}
            className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl overflow-hidden cursor-pointer hover:border-blue-500/50 transition-all shadow-md group"
          >
            <div className="relative h-48 w-full bg-black flex items-center justify-center overflow-hidden">
              <img
                src={item.imagePath}
                alt={item.title}
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-blue-600/90 text-white text-[10px] font-bold shadow-md">
                {item.badge}
              </span>
              <div className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-black/70 flex items-center justify-center text-white backdrop-blur-sm">
                <ZoomIn className="w-4 h-4" />
              </div>
            </div>

            <div className="p-4 space-y-2">
              <h3 className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                {item.description}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-[#282c36] text-xs">
                <span className="text-blue-400 font-semibold">{item.source}</span>
                <span className="text-gray-400 flex items-center gap-1">
                  <span>แตะเพื่อดูแบบซูมขยาย 🔍</span>
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* High-Resolution Zoom Modal */}
      {viewingDiagram && (
        <div
          onClick={() => setViewingDiagram(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between border-b border-[#2b303c] pb-3">
              <div>
                <h3 className="text-base font-bold text-white leading-snug">
                  {viewingDiagram.title}
                </h3>
                <span className="text-xs text-blue-400 font-semibold">{viewingDiagram.source}</span>
              </div>
              <button
                onClick={() => setViewingDiagram(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* High-Res Image */}
            <div className="bg-black rounded-xl overflow-hidden p-2 flex items-center justify-center border border-white/10">
              <img
                src={viewingDiagram.imagePath}
                alt={viewingDiagram.title}
                className="w-full max-h-[50vh] object-contain"
              />
            </div>

            {/* Technical Explanation */}
            <div className="space-y-2 text-xs">
              <div className="bg-black/30 rounded-xl p-3.5 border border-white/5 space-y-1.5">
                <div className="font-bold text-white text-sm">📌 คำอธิบายและเทคนิคช่าง:</div>
                <p className="text-gray-300 leading-relaxed">{viewingDiagram.description}</p>
                {viewingDiagram.technicalNotes && (
                  <div className="pt-2 border-t border-white/10 text-gray-300 whitespace-pre-wrap leading-relaxed">
                    {viewingDiagram.technicalNotes}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
