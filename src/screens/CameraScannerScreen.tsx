import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft as ArrowBack, Camera, Search, AlertTriangle, CheckCircle2, X, RefreshCw, Upload } from 'lucide-react';
import { DtcCode } from '../types';
import { DTC_CODES_DATABASE, findDtcCode } from '../data/dtcCodes';

interface CameraScannerScreenProps {
  onBack: () => void;
}

export const CameraScannerScreen: React.FC<CameraScannerScreenProps> = ({ onBack }) => {
  const [detectedDtc, setDetectedDtc] = useState<DtcCode | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError('ไม่สามารถเข้าถึงกล้องได้ กรุณาอนุญาตสิทธิ์การใช้งาน หรือใช้ฟังก์ชันค้นหารหัสด้านล่าง');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const handleManualSearch = (codeToSearch?: string) => {
    const code = (codeToSearch || manualCode).trim().toUpperCase();
    if (!code) return;

    const matched = findDtcCode(code);
    if (matched) {
      setDetectedDtc(matched);
      setSearchStatus(null);
    } else {
      setDetectedDtc(null);
      setSearchStatus(`พบรหัส ${code} แต่ยังไม่มีข้อมูลในระบบ`);
    }
  };

  // Mock scan simulation for demo / photo selection
  const handleSimulateScan = (code: string) => {
    setManualCode(code);
    handleManualSearch(code);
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
            <Camera className="w-4 h-4 text-blue-400" />
            <span>Camera Scanner DTC</span>
          </h1>
          <p className="text-xs text-gray-400">
            สแกนรหัสไฟกระพริบ / โค้ดกล่อง ECU มอเตอร์ไซค์
          </p>
        </div>
      </div>

      {/* Camera Viewfinder View */}
      <div className="relative rounded-3xl overflow-hidden bg-black aspect-video border border-[#2b303c] shadow-2xl flex items-center justify-center">
        {cameraActive ? (
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="p-6 text-center space-y-3">
            <Camera className="w-12 h-12 text-gray-600 mx-auto" />
            <div className="text-sm font-bold text-gray-300">กล้องยังไม่พร้อมใช้งาน</div>
            {cameraError && <p className="text-xs text-red-400 max-w-xs mx-auto">{cameraError}</p>}
            <button
              onClick={startCamera}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
            >
              เปิดกล้องใหม่
            </button>
          </div>
        )}

        {/* Viewfinder Target Overlay */}
        {cameraActive && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
            <div className="w-64 h-24 border-2 border-green-500 rounded-xl relative flex items-center justify-center shadow-lg bg-green-500/5">
              <span className="text-[11px] text-green-300 font-semibold px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm">
                จัดวางป้ายรหัส DTC ให้อยู่ในกรอบ
              </span>
              <span className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-green-400" />
              <span className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-green-400" />
              <span className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-green-400" />
              <span className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-green-400" />
            </div>
          </div>
        )}
      </div>

      {/* Detected DTC Output Result Card */}
      {detectedDtc && (
        <div className="bg-[#1c1f26] border-2 border-blue-600 rounded-2xl p-4 shadow-xl space-y-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-mono font-bold text-xs">
                DTC
              </div>
              <div>
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-red-500/20 text-red-400 font-bold border border-red-500/30">
                  {detectedDtc.code}
                </span>
                <span className="text-xs text-gray-400 ml-2">
                  ความรุนแรง: <strong className="text-white">{detectedDtc.severity}</strong>
                </span>
              </div>
            </div>
            <button
              onClick={() => setDetectedDtc(null)}
              className="text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-2">
            <h3 className="text-sm font-bold text-white leading-snug">
              {detectedDtc.description}
            </h3>
            <div className="text-xs text-blue-400 mt-1">
              ระบบที่เกี่ยวข้อง: <strong>{detectedDtc.component}</strong>
            </div>
          </div>
        </div>
      )}

      {searchStatus && (
        <div className="bg-amber-950/40 border border-amber-800 rounded-xl p-3 text-xs text-amber-300 flex items-center justify-between">
          <span>{searchStatus}</span>
          <button onClick={() => setSearchStatus(null)} className="text-amber-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Manual Search & Quick Code Testing */}
      <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
          ค้นหารหัสข้อผิดพลาดด้วยตัวเอง (DTC Lookup)
        </h3>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleManualSearch();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder="พิมพ์รหัส เช่น P0120, P0107, P0300"
            className="flex-1 bg-[#121316] border border-[#2b303c] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 font-mono uppercase"
          />
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
          >
            <Search className="w-4 h-4" />
            <span>ค้นหา</span>
          </button>
        </form>

        {/* Quick Common Motorcycle Codes */}
        <div className="pt-2">
          <span className="text-[11px] text-gray-400 block mb-1.5">รหัสที่พบบ่อยในรถมอเตอร์ไซค์หัวฉีด:</span>
          <div className="flex flex-wrap gap-1.5 text-xs font-mono">
            {['P0107', 'P0115', 'P0120', 'P0130', 'P0200', 'P0300', 'P0335', 'P0560'].map(code => (
              <button
                key={code}
                onClick={() => handleSimulateScan(code)}
                className="px-2.5 py-1 rounded-lg bg-black/40 hover:bg-blue-600 hover:text-white text-gray-300 border border-white/5 transition-colors"
              >
                {code}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
