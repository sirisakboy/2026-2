import React, { useState, useEffect } from 'react';
import {
  Wrench,
  AlertTriangle,
  BellRing,
  Droplet,
  Radio,
  Heart,
  Radar,
  Play,
  Pause,
  Package,
  Film,
  BookOpen,
  Calculator,
  Tv,
  Camera,
  Paintbrush,
  Palette,
  Zap,
  Cloud,
  Bot
} from 'lucide-react';
import { radioEngine } from '../data/radioStations';
import { getStoredReminder, calculateReminderStats } from '../data/oilReminder';
import { ScreenRoute } from '../types';

interface DashboardScreenProps {
  onNavigate: (route: ScreenRoute) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({ onNavigate }) => {
  const [reminder, setReminder] = useState(getStoredReminder());
  const [radioState, setRadioState] = useState(radioEngine.getState());
  const [isBookmarked, setIsBookmarked] = useState(false);

  useEffect(() => {
    setReminder(getStoredReminder());
    const unsub = radioEngine.subscribe(() => {
      setRadioState(radioEngine.getState());
    });
    return unsub;
  }, []);

  const stats = calculateReminderStats(reminder);
  const { currentStation, isPlaying, isBuffering } = radioState;

  const features = [
    {
      id: 'product_prices' as ScreenRoute,
      title: 'Product Price List',
      subtitle: 'รายการสินค้า & ราคาช่าง น้ำมัน อะไหล่ ค่าแรง',
      icon: Package,
      tag: 'feature_card_product_price_list'
    },
    {
      id: 'movie_online' as ScreenRoute,
      title: 'Movie Online',
      subtitle: 'ดูหนังออนไลน์ ซีรีส์ HD จาก Movie911HD',
      icon: Film,
      tag: 'feature_card_movie_online'
    },
    {
      id: 'manual_viewer' as ScreenRoute,
      title: 'Motorcycle Manuals',
      subtitle: 'คู่มือซ่อมบำรุงตามระยะ ซูมไดอะแกรม & ทีละสเต็ป',
      icon: BookOpen,
      tag: 'feature_card_motorcycle_manuals'
    },
    {
      id: 'calculator' as ScreenRoute,
      title: 'Maintenance Calculator',
      subtitle: 'ความตึงโซ่ กำลังอัด จูนอากาศ-น้ำมัน & แปลงหน่วย',
      icon: Calculator,
      tag: 'feature_card_maintenance_calculator'
    },
    {
      id: 'online_tv' as ScreenRoute,
      title: 'Thai Online TV',
      subtitle: 'ทีวีออนไลน์สด IPTV-Org ทั่วไทย 24 ชม.',
      icon: Tv,
      tag: 'feature_card_thai_online_tv'
    },
    {
      id: 'camera_scanner' as ScreenRoute,
      title: 'Camera Scan DTC',
      subtitle: 'สแกนรหัสข้อผิดพลาดรถและไฟกระพริบ',
      icon: Camera,
      tag: 'feature_card_camera_scan_dtc'
    },
    {
      id: 'paint_guide' as ScreenRoute,
      title: 'Repair Guides',
      subtitle: 'คู่มือซ่อม & ทำสีมอเตอร์ไซค์ 2K',
      icon: Paintbrush,
      tag: 'feature_card_repair_guides'
    },
    {
      id: 'paint_mixing' as ScreenRoute,
      title: 'Paint Mixing & Tools',
      subtitle: 'เทียบสี ซ่อมผิว ผสม 2K & เครื่องมือ',
      icon: Palette,
      tag: 'feature_card_paint_mixing_&_tools'
    },
    {
      id: 'pinout_library' as ScreenRoute,
      title: 'CDI/ECU Pinout',
      subtitle: 'Wiring diagrams & ไดอะแกรมกล่อง MotorIndy',
      icon: Zap,
      tag: 'feature_card_cdi/ecu_pinout'
    },
    {
      id: 'cloud_sql' as ScreenRoute,
      title: 'Cloud SQL Database',
      subtitle: 'เชื่อมต่อฐานข้อมูล SQL Cloud (MySQL / PostgreSQL)',
      icon: Cloud,
      tag: 'feature_card_cloud_sql_database'
    }
  ];

  return (
    <div className="min-h-full pb-28 pt-2 px-4 max-w-2xl mx-auto space-y-4">
      {/* Professional Workshop Header */}
      <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 flex items-center justify-between shadow-md">
        <div>
          <h1 className="text-lg font-bold text-white tracking-wide flex items-center gap-2">
            <span>MotorBoy Pro Workshop</span>
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30">
              ☁️ Cloud SQL Active
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              🤖 ช่างบอย AI พร้อมใช้งาน
            </span>
          </div>
        </div>
        <div className="w-11 h-11 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30 shrink-0">
          <Wrench className="w-5 h-5" />
        </div>
      </div>

      {/* Service Reminder Visual Status Card */}
      <div
        onClick={() => onNavigate('service_reminder')}
        data-testid="dashboard_oil_reminder_banner"
        className={`p-4 rounded-2xl border cursor-pointer transition-all hover:scale-[1.01] shadow-md ${
          stats.isDue
            ? 'bg-red-950/40 border-red-800 text-red-200'
            : stats.isNearDue
            ? 'bg-amber-950/40 border-amber-800 text-amber-200'
            : 'bg-[#1c1f26] border-[#2b303c] text-gray-200'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 shadow-md ${
                stats.isDue
                  ? 'bg-red-600'
                  : stats.isNearDue
                  ? 'bg-amber-500'
                  : 'bg-blue-600'
              }`}
            >
              {stats.isDue ? (
                <AlertTriangle className="w-5 h-5" />
              ) : stats.isNearDue ? (
                <BellRing className="w-5 h-5" />
              ) : (
                <Droplet className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="font-bold text-sm leading-snug">
                {stats.isDue
                  ? 'เตือน: ถึงรอบถ่ายน้ำมันเครื่องแล้ว!'
                  : stats.isNearDue
                  ? 'ใกล้ถึงรอบถ่ายน้ำมันเครื่อง'
                  : 'ระบบแจ้งเตือนเปลี่ยนน้ำมันเครื่อง'}
              </div>
              <div className="text-xs opacity-75 font-mono">
                {reminder.bikeModel} • ไมล์ล่าสุด: {reminder.lastOilChangeMileage.toLocaleString()} กม.
              </div>
            </div>
          </div>
          <button className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-colors shrink-0">
            ดูรายละเอียด
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mb-2">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              stats.isDue ? 'bg-red-500' : stats.isNearDue ? 'bg-amber-500' : 'bg-blue-500'
            }`}
            style={{ width: `${Math.round(stats.progressFraction * 100)}%` }}
          />
        </div>

        <div className="flex justify-between items-center text-xs">
          <span className="font-mono text-gray-300">
            ปัจจุบัน: {reminder.currentMileage.toLocaleString()} กม.
          </span>
          <span
            className={`font-semibold ${
              stats.isDue
                ? 'text-red-400 font-bold'
                : stats.isNearDue
                ? 'text-amber-400 font-bold'
                : 'text-gray-300'
            }`}
          >
            {stats.isDue
              ? `⚠️ เกินกำหนดแล้ว ${(reminder.currentMileage - stats.nextDueMileage).toLocaleString()} กม.`
              : `เหลืออีก ${stats.kmRemaining.toLocaleString()} กม. (กำหนด ${stats.nextDueMileage.toLocaleString()} กม.)`}
          </span>
        </div>
      </div>

      {/* Thai Radio Banner Card */}
      <div
        onClick={() => onNavigate('radio_scanner')}
        data-testid="dashboard_radio_banner"
        className="rounded-2xl p-4 bg-gradient-to-br from-[#1a2333] to-[#161a22] border border-blue-900/50 shadow-md cursor-pointer hover:border-blue-500/40 transition-all"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-600/30 shrink-0">
              <Radio className="w-6 h-6" />
            </div>
            <div>
              <div className="font-bold text-sm text-white flex items-center gap-2">
                <span>วิทยุออนไลน์ประเทศไทย</span>
              </div>
              <div className="flex items-center gap-2 text-xs mt-0.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-500'
                  }`}
                />
                <span className="text-blue-400 font-semibold font-mono">
                  {isPlaying ? `ON-AIR: ${currentStation.frequency}` : 'พร้อมสตรีมมิ่ง 24 ชม.'}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-green-500/20 text-green-400 border border-green-500/30">
                  🔊 ไม่ต้องเสียบหูฟัง
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setIsBookmarked(!isBookmarked)}
              title="บันทึกคลื่นโปรด"
              className="p-2 rounded-full text-gray-400 hover:text-pink-400 hover:bg-white/5 transition-colors"
            >
              <Heart
                className={`w-5 h-5 ${
                  isBookmarked ? 'fill-pink-500 text-pink-500' : 'text-gray-400'
                }`}
              />
            </button>
            <button
              onClick={() => onNavigate('radio_scanner')}
              title="สแกนคลื่นสด"
              className="p-2 rounded-full text-blue-400 hover:bg-blue-500/10 transition-colors"
            >
              <Radar className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Current playing inside banner */}
        <div className="mt-3 bg-black/40 border border-white/5 rounded-xl p-2.5 flex items-center justify-between">
          <div className="overflow-hidden mr-2">
            <div className="text-xs font-bold text-white truncate">{currentStation.name}</div>
            <div className="text-[11px] text-gray-400 truncate">
              {currentStation.category} • {currentStation.province}
            </div>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              radioEngine.togglePlayPause();
            }}
            className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shrink-0 shadow-md"
          >
            {isBuffering ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : isPlaying ? (
              <Pause className="w-4 h-4 fill-current" />
            ) : (
              <Play className="w-4 h-4 fill-current ml-0.5" />
            )}
          </button>
        </div>
      </div>

      {/* Core Features Header */}
      <div className="pt-2">
        <h2 className="text-sm font-bold uppercase tracking-wider text-gray-400 px-1">
          ฟังก์ชันหลักประจำอู่ (Core Features)
        </h2>
      </div>

      {/* Grid of features */}
      <div className="grid grid-cols-2 gap-3">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <div
              key={feature.id}
              onClick={() => onNavigate(feature.id)}
              data-testid={feature.tag}
              className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 flex flex-col justify-between cursor-pointer hover:border-blue-500/50 hover:bg-[#222630] transition-all group shadow-sm min-h-[140px]"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-600/15 border border-blue-500/20 text-blue-400 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                <Icon className="w-5 h-5" />
              </div>
              <div className="mt-3">
                <div className="font-bold text-white text-sm group-hover:text-blue-400 transition-colors">
                  {feature.title}
                </div>
                <div className="text-xs text-gray-400 line-clamp-2 mt-0.5 leading-snug">
                  {feature.subtitle}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Extended Floating Action Button: ช่างบอย AI */}
      <button
        onClick={() => onNavigate('gemini_chat')}
        data-testid="fab_gemini_ai"
        className="fixed bottom-20 right-4 z-30 flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-95 text-white font-bold rounded-full shadow-2xl shadow-blue-500/40 border border-blue-400/30 transition-all"
      >
        <Bot className="w-5 h-5" />
        <span className="text-sm">ช่างบอย AI</span>
      </button>
    </div>
  );
};
