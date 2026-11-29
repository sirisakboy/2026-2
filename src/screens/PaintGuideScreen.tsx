import React from 'react';
import { ArrowLeft as ArrowBack, Paintbrush, Palette, ChevronRight, CheckCircle2, ShieldCheck, Flame } from 'lucide-react';
import { SURFACE_REPAIR_STAGES } from '../data/paintData';

interface PaintGuideScreenProps {
  onBack: () => void;
  onOpenMixing: () => void;
}

export const PaintGuideScreen: React.FC<PaintGuideScreenProps> = ({ onBack, onOpenMixing }) => {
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
              <Paintbrush className="w-4 h-4 text-blue-400" />
              <span>คู่มือซ่อมสี & พ่นสี 2K มอเตอร์ไซค์</span>
            </h1>
            <p className="text-xs text-gray-400">
              มาตรฐานงานซ่อมสีระดับศูนย์บริการ บอย อะไหล่ยนต์
            </p>
          </div>
        </div>

        <button
          onClick={onOpenMixing}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md transition-colors"
        >
          <Palette className="w-4 h-4" />
          <span>สูตรผสมสี</span>
        </button>
      </div>

      {/* Quick Mixing Promo Card */}
      <div
        onClick={onOpenMixing}
        className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-600/40 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-blue-400 transition-all shadow-md"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shrink-0">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold text-sm text-white">เครื่องคำนวณสูตรผสมสี 2K & เคลียร์</div>
            <div className="text-xs text-gray-300">
              สูตร 4:1, 2:1, ปรับ % ทินเนอร์ และตัวจับเวลา Pot-life
            </div>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-blue-400 shrink-0" />
      </div>

      {/* Professional Stages List */}
      <div className="space-y-3">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">
          6 ขั้นตอนการซ่อมสีและเตรียมผิวระดับโปร (Professional Stages)
        </h2>

        {SURFACE_REPAIR_STAGES.map((stage) => (
          <div
            key={stage.stageNumber}
            className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-2.5 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-xl bg-blue-600/20 border border-blue-500/30 text-blue-400 font-bold flex items-center justify-center text-xs shrink-0">
                {stage.stageNumber}
              </span>
              <div>
                <h3 className="font-bold text-white text-sm">{stage.stageNameTh}</h3>
                <span className="text-[10px] text-gray-400 font-mono">{stage.stageNameEn}</span>
              </div>
            </div>

            <p className="text-xs text-gray-300 pl-9 leading-relaxed">
              <strong>เป้าหมาย: </strong>{stage.objective}
            </p>

            <div className="bg-black/30 rounded-xl p-2.5 border border-white/5 text-xs text-amber-300 pl-3">
              <strong>เครื่องมือ: </strong>{stage.requiredGritTools}
            </div>

            <div className="space-y-1 pl-9 text-xs">
              {stage.stepInstructions.map((inst, iIdx) => (
                <div key={iIdx} className="text-gray-400 flex items-start gap-1.5">
                  <span className="text-blue-400">•</span>
                  <span>{inst}</span>
                </div>
              ))}
            </div>

            <div className="bg-green-950/30 border border-green-900/40 rounded-xl p-2.5 text-xs text-green-300 pl-3 flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0 mt-0.5" />
              <div>
                <strong>การตรวจเช็คคุณภาพ: </strong>{stage.qualityCheckPoint}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
