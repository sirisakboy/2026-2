import React, { useState } from 'react';
import { ArrowLeft as ArrowBack, Droplet, AlertTriangle, BellRing, CheckCircle2, RotateCcw, Save, Plus } from 'lucide-react';
import { OilChangeReminder } from '../types';
import { getStoredReminder, saveReminder, calculateReminderStats } from '../data/oilReminder';
import { auth, syncOilReminderToCloud } from '../services/firebase';

interface ServiceReminderScreenProps {
  onBack: () => void;
}

export const ServiceReminderScreen: React.FC<ServiceReminderScreenProps> = ({ onBack }) => {
  const [reminder, setReminder] = useState<OilChangeReminder>(getStoredReminder());
  const [isEditing, setIsEditing] = useState(false);

  // Form states
  const [bikeModel, setBikeModel] = useState(reminder.bikeModel);
  const [lastMileage, setLastMileage] = useState(reminder.lastOilChangeMileage.toString());
  const [currentMileage, setCurrentMileage] = useState(reminder.currentMileage.toString());
  const [intervalKm, setIntervalKm] = useState(reminder.intervalKm.toString());
  const [oilBrandGrade, setOilBrandGrade] = useState(reminder.oilBrandGrade);
  const [notes, setNotes] = useState(reminder.notes);
  const [saveToast, setSaveToast] = useState('');

  const stats = calculateReminderStats(reminder);

  const handleSave = () => {
    const updated: OilChangeReminder = {
      bikeModel: bikeModel.trim() || 'Honda Wave 110i',
      lastOilChangeMileage: parseInt(lastMileage) || 0,
      currentMileage: parseInt(currentMileage) || 0,
      intervalKm: parseInt(intervalKm) || 2000,
      lastChangeDate: new Date().toISOString().split('T')[0],
      oilBrandGrade: oilBrandGrade.trim() || '10W-30 JASO MA',
      notes: notes.trim()
    };
    setReminder(updated);
    saveReminder(updated);
    if (auth.currentUser) {
      syncOilReminderToCloud(updated).catch(console.error);
    }
    setIsEditing(false);
    showToast('บันทึกข้อมูลเลขไมล์และซิงค์ขึ้นคลาวด์เรียบร้อยแล้ว!');
  };

  const handleAddKm = (added: number) => {
    const newCurrent = reminder.currentMileage + added;
    const updated = { ...reminder, currentMileage: newCurrent };
    setReminder(updated);
    setCurrentMileage(newCurrent.toString());
    saveReminder(updated);
    if (auth.currentUser) {
      syncOilReminderToCloud(updated).catch(console.error);
    }
    showToast(`อัปเดตไมล์ +${added} กม. เรียบร้อย`);
  };

  const handleResetOilChange = () => {
    if (confirm(`ยืนยันการบันทึกว่าได้ถ่ายน้ำมันเครื่องรอบนี้แล้วที่เลขไมล์ ${reminder.currentMileage} กม.?`)) {
      const updated: OilChangeReminder = {
        ...reminder,
        lastOilChangeMileage: reminder.currentMileage,
        lastChangeDate: new Date().toISOString().split('T')[0]
      };
      setReminder(updated);
      setLastMileage(reminder.currentMileage.toString());
      saveReminder(updated);
      if (auth.currentUser) {
        syncOilReminderToCloud(updated).catch(console.error);
      }
      showToast('รีเซ็ตรอบถ่ายน้ำมันเครื่องใหม่เรียบร้อยแล้ว! 🛢️');
    }
  };

  const showToast = (msg: string) => {
    setSaveToast(msg);
    setTimeout(() => setSaveToast(''), 3000);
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
            <Droplet className="w-4 h-4 text-blue-400" />
            <span>ระบบแจ้งเตือนเปลี่ยนถ่ายน้ำมันเครื่อง</span>
          </h1>
          <p className="text-xs text-gray-400">
            ตรวจเช็กระยะไมล์คงเหลือและคำนวณรอบเซอร์วิสรถ
          </p>
        </div>
      </div>

      {/* Toast Notification */}
      {saveToast && (
        <div className="bg-green-600/90 text-white text-xs font-bold py-2 px-4 rounded-xl shadow-lg flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{saveToast}</span>
        </div>
      )}

      {/* Main Status Banner Card */}
      <div
        className={`p-5 rounded-2xl border shadow-lg ${
          stats.isDue
            ? 'bg-red-950/40 border-red-800'
            : stats.isNearDue
            ? 'bg-amber-950/40 border-amber-800'
            : 'bg-[#1c1f26] border-[#2b303c]'
        }`}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-md ${
                stats.isDue
                  ? 'bg-red-600'
                  : stats.isNearDue
                  ? 'bg-amber-500'
                  : 'bg-blue-600'
              }`}
            >
              {stats.isDue ? (
                <AlertTriangle className="w-6 h-6" />
              ) : stats.isNearDue ? (
                <BellRing className="w-6 h-6" />
              ) : (
                <Droplet className="w-6 h-6" />
              )}
            </div>

            <div>
              <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-white/10 text-gray-300">
                {reminder.bikeModel}
              </span>
              <h2 className="text-base font-bold text-white mt-1">
                {stats.isDue
                  ? '⚠️ ถึงกำหนดถ่ายน้ำมันเครื่องแล้ว!'
                  : stats.isNearDue
                  ? '🔔 ใกล้ถึงรอบถ่ายน้ำมันเครื่อง'
                  : '✅ สภาพน้ำมันเครื่องอยู่ในเกณฑ์ปกติ'}
              </h2>
            </div>
          </div>
        </div>

        {/* Progress Bar & Mileage Numbers */}
        <div className="mt-5 space-y-2">
          <div className="w-full h-3 rounded-full bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                stats.isDue ? 'bg-red-500' : stats.isNearDue ? 'bg-amber-500' : 'bg-blue-500'
              }`}
              style={{ width: `${Math.round(stats.progressFraction * 100)}%` }}
            />
          </div>

          <div className="flex justify-between items-center text-xs font-mono">
            <span className="text-gray-400">
              ไมล์เปลี่ยนล่าสุด: {reminder.lastOilChangeMileage.toLocaleString()} กม.
            </span>
            <span className="text-white font-bold">
              กำหนดรอบถัดไป: {stats.nextDueMileage.toLocaleString()} กม.
            </span>
          </div>
        </div>

        {/* Big Odometer Stats Box */}
        <div className="mt-4 grid grid-cols-2 gap-3 pt-3 border-t border-white/10 text-center font-mono">
          <div className="bg-black/30 rounded-xl p-3 border border-white/5">
            <div className="text-[11px] text-gray-400 font-sans">เลขไมล์ปัจจุบัน</div>
            <div className="text-lg font-bold text-white">
              {reminder.currentMileage.toLocaleString()} <span className="text-xs font-sans">กม.</span>
            </div>
          </div>

          <div
            className={`rounded-xl p-3 border ${
              stats.isDue
                ? 'bg-red-900/30 border-red-700/50 text-red-300'
                : stats.isNearDue
                ? 'bg-amber-900/30 border-amber-700/50 text-amber-300'
                : 'bg-blue-900/30 border-blue-700/50 text-blue-300'
            }`}
          >
            <div className="text-[11px] font-sans opacity-80">
              {stats.isDue ? 'ระยะเกินกำหนด' : 'ระยะทางคงเหลือ'}
            </div>
            <div className="text-lg font-bold">
              {stats.isDue
                ? `+${(reminder.currentMileage - stats.nextDueMileage).toLocaleString()}`
                : stats.kmRemaining.toLocaleString()}{' '}
              <span className="text-xs font-sans">กม.</span>
            </div>
          </div>
        </div>

        {/* Quick Mileage Increments */}
        <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
          <span className="text-xs text-gray-400">เพิ่มเลขไมล์ด่วน:</span>
          <div className="flex items-center gap-1.5 font-mono text-xs">
            <button
              onClick={() => handleAddKm(100)}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200 transition-colors"
            >
              +100
            </button>
            <button
              onClick={() => handleAddKm(500)}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200 transition-colors"
            >
              +500
            </button>
            <button
              onClick={() => handleAddKm(1000)}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-gray-200 transition-colors"
            >
              +1,000
            </button>
          </div>
        </div>

        {/* Reset Action */}
        <div className="mt-4 pt-3 border-t border-white/10 flex gap-2">
          <button
            onClick={handleResetOilChange}
            className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>ถ่ายน้ำมันเครื่องรอบนี้แล้ว (รีเซ็ตไมล์)</span>
          </button>
        </div>
      </div>

      {/* Settings / Edit Card */}
      <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between border-b border-[#2b303c] pb-2">
          <h3 className="text-sm font-bold text-white">ตั้งค่าข้อมูลรถ & สเปกน้ำมัน</h3>
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="text-xs text-blue-400 hover:text-blue-300 font-semibold"
          >
            {isEditing ? 'ปิดการแก้ไข' : 'แก้ไขค่าทั้งหมด'}
          </button>
        </div>

        {isEditing ? (
          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-gray-400 mb-1">รุ่นรถมอเตอร์ไซค์</label>
              <input
                type="text"
                value={bikeModel}
                onChange={(e) => setBikeModel(e.target.value)}
                placeholder="เช่น Honda Wave 110i"
                className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-400 mb-1">ไมล์ล่าสุดที่ถ่าย (กม.)</label>
                <input
                  type="number"
                  value={lastMileage}
                  onChange={(e) => setLastMileage(e.target.value)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">ไมล์ปัจจุบัน (กม.)</label>
                <input
                  type="number"
                  value={currentMileage}
                  onChange={(e) => setCurrentMileage(e.target.value)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-400 mb-1">ระยะรอบถ่าย (กม.)</label>
                <input
                  type="number"
                  value={intervalKm}
                  onChange={(e) => setIntervalKm(e.target.value)}
                  placeholder="เช่น 2000"
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">เกรดน้ำมันเครื่อง</label>
                <input
                  type="text"
                  value={oilBrandGrade}
                  onChange={(e) => setOilBrandGrade(e.target.value)}
                  placeholder="เช่น 10W-30 JASO MA"
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-400 mb-1">บันทึกเพิ่มเติม</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="เช่น เปลี่ยนแหวนรองถ่าย, เปลี่ยนไส้กรองน้ำมันเครื่อง"
                className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={handleSave}
              className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold flex items-center justify-center gap-1.5 shadow-md transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>บันทึกการเปลี่ยนแปลง</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2 text-xs text-gray-300">
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-gray-400">เกรดน้ำมันแนะนำ:</span>
              <span className="font-mono font-semibold text-white">{reminder.oilBrandGrade}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-gray-400">รอบระยะการเปลี่ยน:</span>
              <span className="font-mono text-white">ทุกๆ {reminder.intervalKm.toLocaleString()} กม.</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/5">
              <span className="text-gray-400">วันที่เปลี่ยนล่าสุด:</span>
              <span className="font-mono text-white">{reminder.lastChangeDate}</span>
            </div>
            {reminder.notes && (
              <div className="pt-1">
                <span className="text-gray-400">หมายเหตุ: </span>
                <span className="text-gray-200">{reminder.notes}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
