import React, { useState } from 'react';
import { ArrowLeft as ArrowBack, Activity, Gauge, Wind, Repeat, CheckCircle, AlertTriangle } from 'lucide-react';
import { MotorcycleCalculators } from '../data/calculators';

interface MaintenanceCalculatorScreenProps {
  onBack: () => void;
}

export const MaintenanceCalculatorScreen: React.FC<MaintenanceCalculatorScreenProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState(0);

  // Tab 0: Chain & Sprocket
  const [measuredSlack, setMeasuredSlack] = useState(25);
  const [minSlack, setMinSlack] = useState(25);
  const [maxSlack, setMaxSlack] = useState(35);
  const [frontTeeth, setFrontTeeth] = useState(14);
  const [rearTeeth, setRearTeeth] = useState(36);

  // Tab 1: Compression & CC
  const [bore, setBore] = useState(50.0);
  const [stroke, setStroke] = useState(55.6);
  const [chamberCc, setChamberCc] = useState(12.0);
  const [deckClearance, setDeckClearance] = useState(0.5);
  const [gasketThickness, setGasketThickness] = useState(0.25);
  const [cylinders, setCylinders] = useState(1);

  // Tab 2: Fuel Air & Jetting
  const [baseJet, setBaseJet] = useState(105);
  const [temperature, setTemperature] = useState(32);
  const [altitude, setAltitude] = useState(150);

  // Tab 3: Unit Converter
  const [psiVal, setPsiVal] = useState('32');
  const [nmVal, setNmVal] = useState('24');
  const [ccVal, setCcVal] = useState('800');

  const tabs = [
    { title: 'ความตึงโซ่ & สเตอร์', icon: Activity },
    { title: 'กำลังอัด & ซีซี', icon: Gauge },
    { title: 'จูนอากาศ-น้ำมัน', icon: Wind },
    { title: 'แปลงหน่วย & สเปกขัน', icon: Repeat },
  ];

  // Evaluations
  const chainResult = MotorcycleCalculators.evaluateChainSlack(measuredSlack, minSlack, maxSlack);
  const sprocketResult = MotorcycleCalculators.calculateSprocketRatio(frontTeeth, rearTeeth);
  const compResult = MotorcycleCalculators.calculateCompression(bore, stroke, chamberCc, deckClearance, gasketThickness, cylinders);
  const oversizeRows = MotorcycleCalculators.calculateOversizeComparisons(bore, stroke, chamberCc, deckClearance, gasketThickness);
  const jettingResult = MotorcycleCalculators.calculateJettingCorrection(baseJet, temperature, altitude);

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
          <h1 className="text-base font-bold text-white">MotorBoy Tech Calculator</h1>
          <p className="text-xs text-gray-400">คำนวณงานซ่อม & จูนเครื่องยนต์มอเตอร์ไซค์</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-xs">
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.title}
              onClick={() => setActiveTab(idx)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl whitespace-nowrap font-semibold transition-all shrink-0 ${
                activeTab === idx
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-[#1c1f26] text-gray-400 hover:text-white border border-[#2b303c]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.title}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 0: Chain & Sprocket */}
      {activeTab === 0 && (
        <div className="space-y-4">
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <span>คำนวณระยะหย่อนโซ่ (Drive Chain Slack)</span>
            </h2>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-gray-400">ระยะหย่อนที่วัดได้จริง:</span>
                  <span className="text-blue-400 font-bold font-mono text-sm">{measuredSlack} มม.</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="60"
                  value={measuredSlack}
                  onChange={(e) => setMeasuredSlack(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-gray-400 mb-1">ระยะหย่อนต่ำสุด (Min)</label>
                  <input
                    type="number"
                    value={minSlack}
                    onChange={(e) => setMinSlack(parseFloat(e.target.value) || 20)}
                    className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-1.5 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-gray-400 mb-1">ระยะหย่อนสูงสุด (Max)</label>
                  <input
                    type="number"
                    value={maxSlack}
                    onChange={(e) => setMaxSlack(parseFloat(e.target.value) || 35)}
                    className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-1.5 text-white font-mono"
                  />
                </div>
              </div>

              {/* Status Output */}
              <div
                className={`p-3.5 rounded-xl border ${
                  chainResult.state === 'OPTIMAL'
                    ? 'bg-green-950/40 border-green-800 text-green-200'
                    : 'bg-amber-950/40 border-amber-800 text-amber-200'
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 text-sm mb-1">
                  {chainResult.state === 'OPTIMAL' ? (
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  )}
                  <span>{chainResult.statusSummaryThai}</span>
                </div>
                <p className="text-xs leading-relaxed opacity-90">{chainResult.detailAdviceThai}</p>
              </div>
            </div>
          </div>

          {/* Sprocket Ratio */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Repeat className="w-4 h-4 text-blue-400" />
              <span>คำนวณอัตราทดสเตอร์ (Final Drive Ratio)</span>
            </h2>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">จำนวนฟัน สเตอร์หน้า</label>
                <input
                  type="number"
                  value={frontTeeth}
                  onChange={(e) => setFrontTeeth(parseInt(e.target.value) || 14)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">จำนวนฟัน สเตอร์หลัง</label>
                <input
                  type="number"
                  value={rearTeeth}
                  onChange={(e) => setRearTeeth(parseInt(e.target.value) || 36)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="bg-black/30 rounded-xl p-3 border border-white/5 space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-gray-400">อัตราทดเกียร์สุดท้าย:</span>
                <span className="text-blue-400 font-bold font-mono text-base">{sprocketResult.ratio.toFixed(2)} : 1</span>
              </div>
              <div className="text-white font-semibold">คาแรคเตอร์รถ: {sprocketResult.characterThai}</div>
              <div className="text-gray-400 text-[11px]">{sprocketResult.torqueDescriptionThai}</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: Compression & CC */}
      {activeTab === 1 && (
        <div className="space-y-4">
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Gauge className="w-4 h-4 text-blue-400" />
              <span>คำนวณอัตราส่วนกำลังอัด (CR) & ปริมาตรกระบอกสูบ (CC)</span>
            </h2>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">ขนาดลูกสูบ Bore (มม.)</label>
                <input
                  type="number"
                  step="0.1"
                  value={bore}
                  onChange={(e) => setBore(parseFloat(e.target.value) || 50)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">ระยะชัก Stroke (มม.)</label>
                <input
                  type="number"
                  step="0.1"
                  value={stroke}
                  onChange={(e) => setStroke(parseFloat(e.target.value) || 55.6)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">เบ้าฝาสูบ Chamber (cc)</label>
                <input
                  type="number"
                  step="0.1"
                  value={chamberCc}
                  onChange={(e) => setChamberCc(parseFloat(e.target.value) || 12)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">ปะเก็น + หลบวาล์ว (มม.)</label>
                <input
                  type="number"
                  step="0.05"
                  value={deckClearance + gasketThickness}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value) || 0.75;
                    setDeckClearance(val * 0.6);
                    setGasketThickness(val * 0.4);
                  }}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="bg-black/40 rounded-xl p-3 text-center border border-white/5 font-mono">
                <div className="text-[11px] text-gray-400 font-sans">ความจุกระบอกสูบ</div>
                <div className="text-xl font-bold text-white mt-1">
                  {compResult.totalDisplacementCc.toFixed(1)} <span className="text-xs font-sans text-gray-400">ซีซี</span>
                </div>
              </div>

              <div className="bg-blue-950/40 border border-blue-900/50 rounded-xl p-3 text-center font-mono">
                <div className="text-[11px] text-blue-300 font-sans">อัตราส่วนกำลังอัด (CR)</div>
                <div className="text-xl font-bold text-blue-400 mt-1">
                  {compResult.compressionRatio.toFixed(2)} : 1
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="bg-black/30 rounded-xl p-3 border border-white/5 space-y-1.5 text-xs">
              <div>
                <span className="text-gray-400">น้ำมันเชื้อเพลิงที่แนะนำ: </span>
                <span className="font-semibold text-amber-300">{compResult.fuelOctaneThai}</span>
              </div>
              <div>
                <span className="text-gray-400">เบอร์หัวเทียน: </span>
                <span className="font-semibold text-white">{compResult.sparkPlugHeatRangeThai}</span>
              </div>
              <div>
                <span className="text-gray-400">ความปลอดภัยของเครื่องยนต์: </span>
                <span className="font-semibold text-gray-200">{compResult.engineSafetyLevelThai}</span>
              </div>
            </div>
          </div>

          {/* Oversize Table */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider">
              ตารางเปรียบเทียบไซซ์ลูกสูบ OverSize
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left font-mono">
                <thead className="bg-black/40 text-gray-400 font-sans border-b border-white/5">
                  <tr>
                    <th className="py-2 px-2.5">ไซซ์ลูก</th>
                    <th className="py-2 px-2.5">ขนาด (มม.)</th>
                    <th className="py-2 px-2.5">ซีซี</th>
                    <th className="py-2 px-2.5">กำลังอัด (CR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {oversizeRows.map((row) => (
                    <tr key={row.name} className="hover:bg-white/5">
                      <td className="py-2 px-2.5 font-sans font-medium text-white">{row.name}</td>
                      <td className="py-2 px-2.5 text-blue-400">{row.boreMm.toFixed(2)}</td>
                      <td className="py-2 px-2.5 text-gray-300">{row.displacementCc.toFixed(1)} cc</td>
                      <td className="py-2 px-2.5 text-amber-400">{row.compressionRatio.toFixed(2)}:1</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Fuel Air & Jetting */}
      {activeTab === 2 && (
        <div className="space-y-4">
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Wind className="w-4 h-4 text-blue-400" />
              <span>คำนวณความหนาแน่นอากาศ & จูนนมหนู (Jetting Correction)</span>
            </h2>

            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block text-gray-400 mb-1">เบอร์นมหนูเดิม</label>
                <input
                  type="number"
                  value={baseJet}
                  onChange={(e) => setBaseJet(parseFloat(e.target.value) || 100)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">อุณหภูมิ (°C)</label>
                <input
                  type="number"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value) || 30)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">ความสูง (ม.)</label>
                <input
                  type="number"
                  value={altitude}
                  onChange={(e) => setAltitude(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <div className="bg-black/40 rounded-xl p-3 text-center border border-white/5 font-mono">
                <div className="text-[11px] text-gray-400 font-sans">ความหนาแน่นอากาศ (RAD)</div>
                <div className="text-xl font-bold text-white mt-1">
                  {jettingResult.relativeAirDensityPercent.toFixed(1)}%
                </div>
              </div>

              <div className="bg-blue-950/40 border border-blue-900/50 rounded-xl p-3 text-center font-mono">
                <div className="text-[11px] text-blue-300 font-sans">เบอร์นมหนูที่แนะนำ</div>
                <div className="text-xl font-bold text-blue-400 mt-1">
                  #{jettingResult.recommendedJetSize.toFixed(0)}
                </div>
              </div>
            </div>

            {/* Tuning Advice */}
            <div className="bg-black/30 rounded-xl p-3 border border-white/5 space-y-1.5 text-xs">
              <div className="font-bold text-amber-300">{jettingResult.afrStateThai}</div>
              <p className="text-gray-300 leading-relaxed">{jettingResult.tuningTipsThai}</p>
              <div className="pt-1 text-blue-400">
                <strong>การปรับสกรูอากาศ: </strong>
                <span>{jettingResult.airScrewTurnsThai}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Unit Converter */}
      {activeTab === 3 && (
        <div className="space-y-4 text-xs">
          {/* Pressure */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-white text-sm">แปลงค่าแรงดันลมยาง / แรงดันปั๊มติ๊ก (Pressure)</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={psiVal}
                onChange={(e) => setPsiVal(e.target.value)}
                placeholder="PSI"
                className="w-32 bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
              />
              <span className="text-gray-400 font-bold">PSI</span>
              <span className="text-gray-500">=</span>
              <span className="text-blue-400 font-mono font-bold text-sm">
                {MotorcycleCalculators.psiToBar(parseFloat(psiVal) || 0).toFixed(2)} Bar
              </span>
              <span className="text-gray-500">=</span>
              <span className="text-amber-400 font-mono font-bold text-sm">
                {MotorcycleCalculators.psiToKpa(parseFloat(psiVal) || 0).toFixed(0)} kPa
              </span>
            </div>
          </div>

          {/* Torque */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-white text-sm">แปลงค่าแรงขันปอนด์น็อต (Torque Spec)</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={nmVal}
                onChange={(e) => setNmVal(e.target.value)}
                placeholder="Nm"
                className="w-32 bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
              />
              <span className="text-gray-400 font-bold">Nm</span>
              <span className="text-gray-500">=</span>
              <span className="text-blue-400 font-mono font-bold text-sm">
                {MotorcycleCalculators.nmToLbFt(parseFloat(nmVal) || 0).toFixed(1)} Lb-Ft
              </span>
              <span className="text-gray-500">=</span>
              <span className="text-green-400 font-mono font-bold text-sm">
                {MotorcycleCalculators.nmToKgfM(parseFloat(nmVal) || 0).toFixed(2)} kgf.m
              </span>
            </div>
          </div>

          {/* Volume */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-white text-sm">แปลงปริมาตรน้ำมันเครื่อง / น้ำมันโช้ค (Volume)</h3>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={ccVal}
                onChange={(e) => setCcVal(e.target.value)}
                placeholder="cc"
                className="w-32 bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono"
              />
              <span className="text-gray-400 font-bold">cc / ml</span>
              <span className="text-gray-500">=</span>
              <span className="text-blue-400 font-mono font-bold text-sm">
                {MotorcycleCalculators.ccToLiters(parseFloat(ccVal) || 0).toFixed(2)} ลิตร
              </span>
              <span className="text-gray-500">=</span>
              <span className="text-purple-400 font-mono font-bold text-sm">
                {MotorcycleCalculators.ccToFlOz(parseFloat(ccVal) || 0).toFixed(1)} Fl Oz
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
