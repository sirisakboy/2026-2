import React, { useState } from 'react';
import {
  ArrowLeft as ArrowBack,
  Palette,
  Wrench,
  AlertTriangle,
  HelpCircle,
  FlaskConical,
  Sun,
  ShieldAlert,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import {
  COLOR_MATCHING_STEPS,
  TINTING_RULES,
  SURFACE_REPAIR_STAGES,
  CHEMICAL_SAFETY_ITEMS,
  PAINT_TOOLS_GLOSSARY
} from '../data/paintData';

interface PaintMaintenanceMixingScreenProps {
  onBack: () => void;
}

export const PaintMaintenanceMixingScreen: React.FC<PaintMaintenanceMixingScreenProps> = ({ onBack }) => {
  const [selectedSection, setSelectedSection] = useState(0);

  // 2K Calculator State
  const [calcRatio, setCalcRatio] = useState<'2:1' | '4:1' | '4:1:1' | 'custom'>('4:1');
  const [baseVolumeMl, setBaseVolumeMl] = useState(200);
  const [thinnerPercent, setThinnerPercent] = useState(15);

  // Pot life timer
  const [potLifeMinutes, setPotLifeMinutes] = useState(45);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(45 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const sectionTabs = [
    '🎨 เทคนิคเทียบสี',
    '🛠️ ขั้นตอนซ่อมผิวโปร',
    '☣️ ความปลอดภัยสารเคมี',
    '🧰 อภิธานศัพท์เครื่องมือ',
    '🧪 เครื่องคำนวณ 2K'
  ];

  // Calculate Hardener & Thinner
  const hardenerVolumeMl = calcRatio === '2:1'
    ? baseVolumeMl * 0.5
    : calcRatio === '4:1'
    ? baseVolumeMl * 0.25
    : baseVolumeMl * 0.25;

  const thinnerVolumeMl = (baseVolumeMl + hardenerVolumeMl) * (thinnerPercent / 100);
  const totalMixVolumeMl = baseVolumeMl + hardenerVolumeMl + thinnerVolumeMl;

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timerSecondsLeft > 0) {
      interval = setInterval(() => {
        setTimerSecondsLeft(prev => prev - 1);
      }, 1000);
    } else if (timerSecondsLeft === 0) {
      setIsTimerRunning(false);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSecondsLeft]);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-full pb-28 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Top Bar */}
      <div className="flex items-center gap-3 py-2 border-b border-[#2b303c]">
        <button
          onClick={onBack}
          className="p-2 rounded-full hover:bg-white/10 text-gray-300 hover:text-white transition-colors"
        >
          <ArrowBack className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-base font-bold text-white flex items-center gap-2">
            <Palette className="w-4 h-4 text-blue-400" />
            <span>คู่มือทำสี & ผสมสี 2K ระดับมืออาชีพ</span>
          </h1>
          <p className="text-xs text-gray-400">
            เทียบสี, ซ่อมผิว, ความปลอดภัย PPE และเครื่องคำนวณ 2K
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
        {sectionTabs.map((title, idx) => (
          <button
            key={title}
            onClick={() => setSelectedSection(idx)}
            className={`px-3 py-2 rounded-xl whitespace-nowrap font-semibold transition-all shrink-0 ${
              selectedSection === idx
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-[#1c1f26] text-gray-400 hover:text-white border border-[#2b303c]'
            }`}
          >
            {title}
          </button>
        ))}
      </div>

      {/* Section 0: เทคนิคเทียบสี */}
      {selectedSection === 0 && (
        <div className="space-y-4 text-xs">
          <div className="bg-gradient-to-r from-blue-950/40 to-indigo-950/30 border border-blue-800/40 rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Sun className="w-4 h-4 text-amber-400" />
              <span>การตรวจแสง & ป้องกันภาวะเมทาเมอริซึม (Metamerism)</span>
            </h2>
            <p className="text-gray-300 leading-relaxed">
              เมทาเมอริซึมคือภาวะที่สีดูตรงกันเป๊ะในห้องพ่นไฟนีออน แต่พอนำออกแดดกลับเพี้ยนคนละเฉด! ให้ใช้ไฟฉาย CRI ≥ 96 หรือตรวจแสงแดดธรรมชาติช่วง 10:00 - 14:00 น. เสมอ
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-bold text-gray-300 text-sm">กระบวนการเทียบสี 5 ขั้นตอน</h3>
            {COLOR_MATCHING_STEPS.map((step) => (
              <div key={step.id} className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                    {step.id}
                  </span>
                  <h4 className="font-bold text-white text-sm">{step.titleTh}</h4>
                </div>

                <div className="text-gray-300 leading-relaxed pl-8">
                  <strong>หลักการ: </strong>{step.principle}
                </div>

                <ul className="list-disc list-inside space-y-1 pl-8 text-gray-400">
                  {step.procedure.map((p, pIdx) => (
                    <li key={pIdx}>{p}</li>
                  ))}
                </ul>

                <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-2.5 text-red-300 pl-3">
                  <strong>⚠️ ข้อควรระวัง: </strong>{step.warning}
                </div>

                <div className="bg-blue-950/30 border border-blue-900/40 rounded-xl p-2.5 text-blue-300 pl-3">
                  <strong>⭐ Pro Tip ช่างบอย: </strong>{step.proTip}
                </div>
              </div>
            ))}
          </div>

          {/* Tinting Matrix */}
          <div className="space-y-3 pt-2">
            <h3 className="font-bold text-gray-300 text-sm">ตารางสูตรการปรับแก้แม่สี (Tinting Matrix)</h3>
            <div className="space-y-2.5">
              {TINTING_RULES.map((rule, idx) => (
                <div key={idx} className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-3.5 space-y-1.5">
                  <div className="font-bold text-amber-300 text-xs">{rule.scenario}</div>
                  <div className="text-gray-400">{rule.problem}</div>
                  <div className="bg-black/30 rounded-lg p-2 text-white border border-white/5">
                    <strong className="text-blue-400">วิธีปรับแต่ง: </strong>{rule.adjustmentAction}
                  </div>
                  <div className="text-[11px] text-red-400">คำเตือน: {rule.cautionaryNote}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Section 1: ขั้นตอนซ่อมผิวโปร */}
      {selectedSection === 1 && (
        <div className="space-y-4 text-xs">
          <div className="space-y-3">
            {SURFACE_REPAIR_STAGES.map((stage) => (
              <div key={stage.stageNumber} className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                    {stage.stageNumber}
                  </span>
                  <div>
                    <h4 className="font-bold text-white text-sm">{stage.stageNameTh}</h4>
                    <span className="text-[10px] text-gray-400 font-mono">{stage.stageNameEn}</span>
                  </div>
                </div>

                <div className="text-gray-300 pl-8">
                  <strong>เป้าหมาย: </strong>{stage.objective}
                </div>

                <div className="bg-black/30 rounded-xl p-2.5 border border-white/5 pl-3">
                  <strong className="text-amber-400">เครื่องมือและเบอร์กระดาษทราย: </strong>
                  <span className="text-gray-300">{stage.requiredGritTools}</span>
                </div>

                <div className="space-y-1 pl-8">
                  <strong className="text-white block">ขั้นตอนปฏิบัติ:</strong>
                  {stage.stepInstructions.map((inst, iIdx) => (
                    <div key={iIdx} className="text-gray-400">• {inst}</div>
                  ))}
                </div>

                <div className="bg-green-950/30 border border-green-900/40 rounded-xl p-2.5 text-green-300 pl-3">
                  <strong>จุดตรวจคุณภาพ (Quality Check): </strong>{stage.qualityCheckPoint}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Section 2: ความปลอดภัยสารเคมี */}
      {selectedSection === 2 && (
        <div className="space-y-4 text-xs">
          {CHEMICAL_SAFETY_ITEMS.map((item, idx) => (
            <div key={idx} className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-2.5">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-white text-sm">{item.chemicalName}</h4>
                  <span className="text-red-400 font-semibold">{item.hazardType}</span>
                </div>
              </div>

              <div className="bg-red-950/20 border border-red-900/30 rounded-xl p-2.5 text-red-200">
                <strong>ความเสี่ยงเมื่อสัมผัส: </strong>{item.exposureRisk}
              </div>

              <div className="bg-blue-950/30 border border-blue-900/40 rounded-xl p-2.5 text-blue-200">
                <strong>อุปกรณ์ PPE ที่ต้องสวมใส่: </strong>{item.requiredPPE}
              </div>

              <div className="space-y-1 pl-2">
                <strong className="text-white">กฎความปลอดภัย:</strong>
                {item.safeHandlingRules.map((rule, rIdx) => (
                  <div key={rIdx} className="text-gray-400">• {rule}</div>
                ))}
              </div>

              <div className="bg-amber-950/30 border border-amber-900/40 rounded-xl p-2.5 text-amber-200">
                <strong>การปฐมพยาบาลเบื้องต้น: </strong>{item.emergencyFirstAid}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Section 3: อภิธานศัพท์เครื่องมือ */}
      {selectedSection === 3 && (
        <div className="space-y-3 text-xs">
          {PAINT_TOOLS_GLOSSARY.map((tool, idx) => (
            <div key={idx} className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-white text-sm">{tool.toolNameTh}</h4>
                  <span className="text-[10px] text-gray-400 font-mono">{tool.toolNameEn}</span>
                </div>
                <span className="px-2 py-0.5 rounded bg-blue-600/20 text-blue-400 font-semibold border border-blue-500/30">
                  {tool.category}
                </span>
              </div>

              <p className="text-gray-300 leading-relaxed">{tool.purpose}</p>

              <div className="bg-black/30 rounded-xl p-2.5 border border-white/5 space-y-1">
                <div>
                  <strong className="text-amber-400">สเปกเทคนิค: </strong>
                  <span className="text-gray-300 font-mono">{tool.technicalSpec}</span>
                </div>
                <div>
                  <strong className="text-blue-400">การดูแลรักษา: </strong>
                  <span className="text-gray-400">{tool.maintenanceTip}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Section 4: เครื่องคำนวณ 2K */}
      {selectedSection === 4 && (
        <div className="space-y-4">
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-4 text-xs">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-blue-400" />
              <span>เครื่องคำนวณสัดส่วนสี & เคลียร์ 2K (Interactive Mixing Calculator)</span>
            </h2>

            {/* Ratio Selector */}
            <div>
              <label className="block text-gray-400 mb-1.5">เลือกอัตราส่วนผสมมาตรฐาน:</label>
              <div className="grid grid-cols-3 gap-2 font-mono">
                {(['4:1', '2:1', '4:1:1'] as const).map(ratio => (
                  <button
                    key={ratio}
                    onClick={() => setCalcRatio(ratio)}
                    className={`py-2 rounded-xl font-bold transition-all ${
                      calcRatio === ratio
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-[#121316] text-gray-400 border border-[#2b303c] hover:text-white'
                    }`}
                  >
                    สูตร {ratio}
                  </button>
                ))}
              </div>
            </div>

            {/* Base Amount */}
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-400">ปริมาณเนื้อสี / เคลียร์ (Base):</span>
                <span className="text-blue-400 font-bold font-mono text-sm">{baseVolumeMl} มล.</span>
              </div>
              <input
                type="range"
                min="50"
                max="800"
                step="25"
                value={baseVolumeMl}
                onChange={(e) => setBaseVolumeMl(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Thinner Percentage Slider */}
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-gray-400">สัดส่วนทินเนอร์ 2K (Thinner):</span>
                <span className="text-amber-400 font-bold font-mono text-sm">{thinnerPercent}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="30"
                step="5"
                value={thinnerPercent}
                onChange={(e) => setThinnerPercent(parseInt(e.target.value))}
                className="w-full"
              />
            </div>

            {/* Calculation Output Cards */}
            <div className="grid grid-cols-3 gap-2.5 pt-2 text-center font-mono">
              <div className="bg-black/30 border border-white/5 rounded-xl p-2.5">
                <div className="text-[10px] text-gray-400 font-sans">เนื้อสี (Base)</div>
                <div className="text-base font-bold text-white mt-0.5">{baseVolumeMl} <span className="text-[10px] font-sans">มล.</span></div>
              </div>

              <div className="bg-blue-950/40 border border-blue-900/50 rounded-xl p-2.5">
                <div className="text-[10px] text-blue-300 font-sans">ฮาร์ดเดนเนอร์</div>
                <div className="text-base font-bold text-blue-400 mt-0.5">{hardenerVolumeMl.toFixed(0)} <span className="text-[10px] font-sans">มล.</span></div>
              </div>

              <div className="bg-amber-950/40 border border-amber-900/50 rounded-xl p-2.5">
                <div className="text-[10px] text-amber-300 font-sans">ทินเนอร์ 2K</div>
                <div className="text-base font-bold text-amber-400 mt-0.5">{thinnerVolumeMl.toFixed(0)} <span className="text-[10px] font-sans">มล.</span></div>
              </div>
            </div>

            {/* Total Combined */}
            <div className="bg-gradient-to-r from-blue-900/40 to-indigo-900/40 border border-blue-700/50 rounded-xl p-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">ปริมาณรวมทั้งหมดพร้อมพ่น:</div>
                <div className="text-[11px] text-gray-400">กรองด้วยกรวยกรอง 190 ไมครอนก่อนเทใส่กาพ่น</div>
              </div>
              <div className="text-xl font-bold text-white font-mono">
                {totalMixVolumeMl.toFixed(0)} <span className="text-xs font-sans text-gray-300">มล.</span>
              </div>
            </div>
          </div>

          {/* Pot Life Timer */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-sm">ตัวจับเวลาอายุการใช้งานสีผสมเสร็จ (Pot-Life Timer)</h3>
                <p className="text-gray-400">สี 2K หลังผสมฮาร์ดเดนเนอร์ควรพ่นให้หมดภายใน 45-60 นาที</p>
              </div>
              <div className="text-2xl font-bold font-mono text-amber-400">
                {formatTimer(timerSecondsLeft)}
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => setIsTimerRunning(!isTimerRunning)}
                className={`flex-1 py-2 rounded-xl font-bold text-white flex items-center justify-center gap-1.5 transition-colors ${
                  isTimerRunning ? 'bg-amber-600 hover:bg-amber-500' : 'bg-blue-600 hover:bg-blue-500'
                }`}
              >
                {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{isTimerRunning ? 'หยุดเวลาชั่วคราว' : 'เริ่มจับเวลา Pot-Life'}</span>
              </button>
              <button
                onClick={() => {
                  setIsTimerRunning(false);
                  setTimerSecondsLeft(potLifeMinutes * 60);
                }}
                className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-300"
                title="รีเซ็ตเวลา"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
