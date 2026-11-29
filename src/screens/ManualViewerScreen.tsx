import React, { useState } from 'react';
import { ArrowLeft as ArrowBack, BookOpen, Clock, Wrench, AlertTriangle, ChevronRight, ChevronLeft, ZoomIn, X } from 'lucide-react';
import { Manual, ManualStep } from '../types';
import { MOTORCYCLE_MANUALS } from '../data/manuals';

interface ManualViewerScreenProps {
  onBack: () => void;
}

export const ManualViewerScreen: React.FC<ManualViewerScreenProps> = ({ onBack }) => {
  const [selectedManual, setSelectedManual] = useState<Manual | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  const handleSelectManual = (manual: Manual) => {
    setSelectedManual(manual);
    setCurrentStepIndex(0);
  };

  const handleBackToList = () => {
    setSelectedManual(null);
    setCurrentStepIndex(0);
  };

  return (
    <div className="min-h-full pb-28 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center gap-3 py-2 border-b border-[#2b303c]">
        <button
          onClick={selectedManual ? handleBackToList : onBack}
          className="p-2 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
        >
          <ArrowBack className="w-5 h-5" />
        </button>
        <div className="overflow-hidden">
          <h1 className="text-base font-bold text-white flex items-center gap-2 truncate">
            <BookOpen className="w-4 h-4 text-blue-400 shrink-0" />
            <span className="truncate">
              {selectedManual ? selectedManual.title : 'คู่มือซ่อมบำรุงรถจักรยานยนต์'}
            </span>
          </h1>
          <p className="text-xs text-gray-400 truncate">
            {selectedManual ? selectedManual.bikeModel : 'ขั้นตอนตามระยะ ซูมไดอะแกรม & ค่าแรงขันปอนด์'}
          </p>
        </div>
      </div>

      {!selectedManual ? (
        // Manuals List View
        <div className="space-y-3">
          {MOTORCYCLE_MANUALS.map((manual) => (
            <div
              key={manual.id}
              onClick={() => handleSelectManual(manual)}
              className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl overflow-hidden cursor-pointer hover:border-blue-500/50 transition-all shadow-md group"
            >
              <div className="h-36 w-full relative overflow-hidden bg-black/40">
                <img
                  src={manual.imageUrl}
                  alt={manual.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <span className="absolute top-3 left-3 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600/90 text-white backdrop-blur-sm">
                  {manual.category}
                </span>
                <span className="absolute top-3 right-3 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-black/60 text-gray-300 backdrop-blur-sm flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{manual.estimatedTimeMinutes} นาที</span>
                </span>
                <div className="absolute bottom-2.5 left-3 right-3">
                  <div className="text-[11px] text-gray-300 font-mono">{manual.bikeModel}</div>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h2 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
                  {manual.title}
                </h2>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  {manual.description}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-[#292d37] text-xs">
                  <span className="text-gray-400">
                    ขั้นตอนซ่อม: <strong className="text-white">{manual.steps.length} ขั้นตอน</strong>
                  </span>
                  <span className="text-blue-400 font-semibold flex items-center gap-0.5">
                    <span>เปิดคู่มือ</span>
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        // Manual Step-by-Step Viewer
        <div className="space-y-4">
          {/* Tools Required Bar */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
              <Wrench className="w-4 h-4" />
              <span>เครื่องมือที่จำเป็นสำหรับงานนี้:</span>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {selectedManual.toolsNeeded.map((t, idx) => (
                <span
                  key={idx}
                  className="text-[11px] px-2.5 py-1 rounded-lg bg-black/40 text-gray-300 border border-white/5"
                >
                  • {t}
                </span>
              ))}
            </div>
          </div>

          {/* Current Step Card */}
          {selectedManual.steps[currentStepIndex] && (
            <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl overflow-hidden shadow-lg space-y-4 p-4">
              {/* Step indicator */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-600 text-white shadow-sm">
                  ขั้นตอนที่ {currentStepIndex + 1} จาก {selectedManual.steps.length}
                </span>
                <span className="text-xs text-gray-400 font-mono">
                  Step {currentStepIndex + 1}/{selectedManual.steps.length}
                </span>
              </div>

              {/* Step title */}
              <h3 className="text-base font-bold text-white leading-snug">
                {selectedManual.steps[currentStepIndex].title}
              </h3>

              {/* Step Image */}
              {selectedManual.steps[currentStepIndex].imageUrl && (
                <div
                  onClick={() => setZoomImage(selectedManual.steps[currentStepIndex].imageUrl!)}
                  className="relative h-48 w-full rounded-xl overflow-hidden bg-black/50 cursor-pointer group border border-white/10"
                >
                  <img
                    src={selectedManual.steps[currentStepIndex].imageUrl!}
                    alt="Step preview"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
                  <div className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/70 text-white backdrop-blur-sm flex items-center gap-1 text-[11px]">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>แตะเพื่อซูม</span>
                  </div>
                </div>
              )}

              {/* Step instruction text */}
              <div className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap bg-black/20 p-3.5 rounded-xl border border-white/5">
                {selectedManual.steps[currentStepIndex].instruction}
              </div>

              {/* Caution Alert Box */}
              {selectedManual.steps[currentStepIndex].cautionText && (
                <div className="bg-red-950/40 border border-red-800/80 rounded-xl p-3 flex items-start gap-2.5 text-xs text-red-200">
                  <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-red-300">ข้อควรระวัง: </span>
                    <span>{selectedManual.steps[currentStepIndex].cautionText}</span>
                  </div>
                </div>
              )}

              {/* Torque spec box */}
              {selectedManual.steps[currentStepIndex].torqueSpec && (
                <div className="bg-blue-950/40 border border-blue-800/80 rounded-xl p-3 flex items-center gap-2.5 text-xs text-blue-200 font-mono">
                  <Wrench className="w-4 h-4 text-blue-400 shrink-0" />
                  <div>
                    <span className="font-bold font-sans text-blue-300">ค่าแรงขันปอนด์: </span>
                    <span>{selectedManual.steps[currentStepIndex].torqueSpec}</span>
                  </div>
                </div>
              )}

              {/* Step Navigation Controls */}
              <div className="flex items-center justify-between pt-2 border-t border-[#2b303c]">
                <button
                  onClick={() => setCurrentStepIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentStepIndex === 0}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-gray-800 text-xs font-semibold text-white transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>ขั้นตอนก่อนหน้า</span>
                </button>

                <button
                  onClick={() => setCurrentStepIndex(prev => Math.min(selectedManual.steps.length - 1, prev + 1))}
                  disabled={currentStepIndex === selectedManual.steps.length - 1}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:hover:bg-blue-600 text-xs font-semibold text-white transition-colors shadow-md"
                >
                  <span>ขั้นตอนถัดไป</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* High-Resolution Zoom Modal */}
      {zoomImage && (
        <div
          onClick={() => setZoomImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-zoom-out"
        >
          <div className="relative max-w-3xl max-h-[85vh] w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setZoomImage(null)}
              className="absolute -top-10 right-0 p-2 text-white hover:text-gray-300"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={zoomImage}
              alt="Zoomed Manual Step"
              className="w-full h-auto max-h-[80vh] object-contain rounded-xl shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
};
