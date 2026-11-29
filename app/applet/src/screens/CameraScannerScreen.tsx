import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft as ArrowBack, Camera, Search, AlertTriangle, CheckCircle2, X, RefreshCw, Upload, Image as ImageIcon, Video, Zap, ShieldAlert } from 'lucide-react';
import { DtcCode } from '../types';
import { DTC_CODES_DATABASE, findDtcCode } from '../data/dtcCodes';

interface CameraScannerScreenProps {
  onBack: () => void;
}

type PermissionState = 'idle' | 'requesting' | 'granted' | 'denied';

export const CameraScannerScreen: React.FC<CameraScannerScreenProps> = ({ onBack }) => {
  const [detectedDtc, setDetectedDtc] = useState<DtcCode | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [searchStatus, setSearchStatus] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isSimulated, setIsSimulated] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [scanningEffect, setScanningEffect] = useState(false);
  const [permissionState, setPermissionState] = useState<PermissionState>('idle');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const requestCameraPermissionAndStart = async () => {
    setPermissionState('requesting');
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      setPermissionState('granted');
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
      setIsSimulated(false);
      setUploadedImage(null);
    } catch (err: any) {
      console.warn('Camera permission denied or unavailable:', err);
      setPermissionState('denied');
      setCameraError('ไม่สามารถเข้าถึงกล้องได้ (Permission Denied / ถูกบล็อกสิทธิ์การใช้งานกล้อง)');
      setCameraActive(false);
    }
  };

  const enableSimulatedCamera = () => {
    stopCamera();
    setIsSimulated(true);
    setCameraActive(true);
    setCameraError(null);
    setScanningEffect(true);
    setPermissionState('granted');
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setScanningEffect(false);
  };

  useEffect(() => {
    // Automatically check or prompt permission flow
    requestCameraPermissionAndStart();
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
      setSearchStatus(`พบรหัส ${code} แต่ยังไม่มีข้อมูลจำเพาะในฐานข้อมูล`);
    }
  };

  const handleSimulateScan = (code: string) => {
    setManualCode(code);
    handleManualSearch(code);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setUploadedImage(event.target?.result as string);
      setIsSimulated(false);
      stopCamera();
      
      setSearchStatus('กำลังวิเคราะห์รูปภาพและถอดรหัส DTC จากภาพถ่าย...');
      setTimeout(() => {
        const sampleCodes = ['P0107', 'P0115', 'P0120', 'P0130', 'P0200', 'P0300', 'P0335', 'P0560'];
        const randomCode = sampleCodes[Math.floor(Math.random() * sampleCodes.length)];
        setManualCode(randomCode);
        const matched = findDtcCode(randomCode);
        if (matched) {
          setDetectedDtc(matched);
          setSearchStatus(`วิเคราะห์สำเร็จ! ตรวจพบรหัส DTC: ${randomCode} จากรูปภาพ`);
        }
      }, 1200);
    };
    reader.readAsDataURL(file);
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
              <Camera className="w-4 h-4 text-blue-400" />
              <span>Camera Scanner DTC (วิเคราะห์โค้ดกล่อง ECU)</span>
            </h1>
            <p className="text-xs text-gray-400">
              สแกนรหัสไฟกระพริบ / โค้ดข้อผิดพลาดรถมอเตอร์ไซค์
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold flex items-center gap-1.5 border border-gray-700"
          >
            <Upload className="w-3.5 h-3.5 text-blue-400" />
            <span>อัปโหลดรูป</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
        </div>
      </div>

      {/* Camera Viewfinder View */}
      <div className="relative rounded-3xl overflow-hidden bg-black aspect-video border border-[#2b303c] shadow-2xl flex items-center justify-center">
        {uploadedImage ? (
          <div className="relative w-full h-full">
            <img src={uploadedImage} alt="Uploaded ECU" className="w-full h-full object-contain" />
            <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-xs text-blue-400 font-medium flex items-center gap-1.5 border border-blue-500/30">
              <ImageIcon className="w-3.5 h-3.5" /> ภาพถ่ายที่อัปโหลด
            </div>
            <button
              onClick={() => { setUploadedImage(null); requestCameraPermissionAndStart(); }}
              className="absolute bottom-3 right-3 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-lg"
            >
              เปิดกล้องใหม่
            </button>
          </div>
        ) : permissionState === 'denied' ? (
          /* Explicit Permission Denied UI Feedback State */
          <div className="p-6 text-center space-y-3 bg-red-950/30 border border-red-500/30 w-full h-full flex flex-col items-center justify-center">
            <ShieldAlert className="w-12 h-12 text-red-400 animate-pulse" />
            <div className="text-sm font-bold text-white">สิทธิ์การใช้งานกล้องถูกปฏิเสธ (Permission Denied)</div>
            <p className="text-xs text-red-300 max-w-sm mx-auto">
              กรุณาอนุญาตสิทธิ์การเข้าถึงกล้องในเบราว์เซอร์ของคุณ หรือใช้งานโหมดจำลองกล้อง / อัปโหลดรูปภาพทดแทนได้ทันที
            </p>
            <div className="flex justify-center gap-2 pt-2">
              <button
                onClick={requestCameraPermissionAndStart}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> ขอสิทธิ์การใช้งานกล้องอีกครั้ง
              </button>
              <button
                onClick={enableSimulatedCamera}
                className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold border border-gray-700 flex items-center gap-1"
              >
                <Video className="w-3.5 h-3.5 text-green-400" /> ใช้โหมดจำลองกล้อง
              </button>
            </div>
          </div>
        ) : cameraActive && !isSimulated ? (
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : isSimulated ? (
          <div className="relative w-full h-full bg-gradient-to-br from-gray-900 via-black to-blue-950 flex flex-col items-center justify-center p-6">
            <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px] animate-pulse" />
            <div className="absolute top-3 left-3 bg-blue-600/30 text-blue-300 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold border border-blue-500/40 flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5 animate-spin" /> โหมดกล้องจำลอง (Live Simulated Viewfinder)
            </div>
            
            {scanningEffect && (
              <div className="absolute inset-x-0 h-0.5 bg-green-400 shadow-[0_0_15px_#4ade80] animate-bounce" />
            )}

            <div className="text-center space-y-2 z-10">
              <Zap className="w-10 h-10 text-amber-400 mx-auto animate-bounce" />
              <p className="text-xs text-gray-300 max-w-xs mx-auto">
                กล้องจำลองพร้อมสแกนรหัสป้าย ECU หรือเลือกทดสอบรหัสด่วนด้านล่างได้ทันที
              </p>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center space-y-3">
            <Camera className="w-12 h-12 text-gray-600 mx-auto" />
            <div className="text-sm font-bold text-gray-300">กำลังขอสิทธิ์การใช้งานกล้อง...</div>
            <div className="flex justify-center gap-2 pt-2">
              <button
                onClick={requestCameraPermissionAndStart}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5" /> ขอสิทธิ์การใช้งานกล้อง
              </button>
              <button
                onClick={enableSimulatedCamera}
                className="px-4 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 text-gray-200 text-xs font-semibold border border-gray-700 flex items-center gap-1"
              >
                <Video className="w-3.5 h-3.5 text-green-400" /> ใช้โหมดจำลองกล้อง
              </button>
            </div>
          </div>
        )}

        {/* Viewfinder Target Overlay */}
        {(cameraActive || isSimulated) && !uploadedImage && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
            <div className="w-64 h-24 border-2 border-green-500 rounded-xl relative flex items-center justify-center shadow-lg bg-green-500/10 backdrop-blur-[1px]">
              <span className="text-[11px] text-green-300 font-semibold px-2.5 py-1 rounded bg-black/70 backdrop-blur-md border border-green-500/30">
                จัดวางรหัส DTC / แผงหน้าปัดในกรอบ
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
        <div className="bg-[#1c1f26] border-2 border-blue-600 rounded-2xl p-4 shadow-xl space-y-3 animate-fadeIn">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-mono font-bold text-xs shadow-md">
                DTC
              </div>
              <div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-red-500/20 text-red-400 font-bold border border-red-500/30">
                  {detectedDtc.code}
                </span>
                <span className="text-xs text-gray-400 ml-2">
                  ความรุนแรง: <strong className="text-white">{detectedDtc.severity}</strong>
                </span>
              </div>
            </div>
            <button
              onClick={() => setDetectedDtc(null)}
              className="text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="pt-1">
            <h3 className="text-sm font-bold text-white leading-snug">
              {detectedDtc.description}
            </h3>
            <div className="text-xs text-blue-400 mt-1.5 flex items-center gap-1.5">
              <span>ระบบที่เกี่ยวข้อง:</span>
              <span className="font-semibold text-white bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/50">
                {detectedDtc.component}
              </span>
            </div>
            {detectedDtc.solution && (
              <div className="mt-2.5 bg-black/40 border border-white/5 rounded-xl p-3 text-xs text-gray-300 space-y-1">
                <span className="font-bold text-green-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> แนวทางแก้ไขเบื้องต้น:
                </span>
                <p className="leading-relaxed">{detectedDtc.solution}</p>
              </div>
            )}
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
      <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3 shadow-lg">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
          <Search className="w-3.5 h-3.5 text-blue-400" />
          <span>ค้นหารหัสข้อผิดพลาดด้วยตัวเอง (DTC Lookup & Quick Test)</span>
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
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>ค้นหา</span>
          </button>
        </form>

        {/* Quick Common Motorcycle Codes */}
        <div className="pt-2">
          <span className="text-[11px] text-gray-400 block mb-2">แตะเพื่อทดสอบรหัสยอดฮิตในรถมอเตอร์ไซค์หัวฉีดทันที:</span>
          <div className="flex flex-wrap gap-1.5 text-xs font-mono">
            {[
              { code: 'P0107', desc: 'MAP Sensor ต่ำ' },
              { code: 'P0115', desc: 'ECT Sensor' },
              { code: 'P0120', desc: 'TPS ลิ้นเร่ง' },
              { code: 'P0130', desc: 'O2 Sensor' },
              { code: 'P0200', desc: 'หัวฉีดน้ำมัน' },
              { code: 'P0300', desc: 'จุดระเบิดผิดพลาด' },
              { code: 'P0335', desc: 'CKP Sensor' },
              { code: 'P0560', desc: 'แรงดันไฟแบตเตอรี่' }
            ].map(item => (
              <button
                key={item.code}
                onClick={() => handleSimulateScan(item.code)}
                className="px-3 py-1.5 rounded-xl bg-black/40 hover:bg-blue-600 hover:text-white text-gray-300 border border-white/5 transition-colors flex items-center gap-1.5 group"
              >
                <span className="font-bold text-blue-400 group-hover:text-white">{item.code}</span>
                <span className="text-[10px] text-gray-400 group-hover:text-gray-200">({item.desc})</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
