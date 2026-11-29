import React, { useState, useEffect } from 'react';
import {
  ArrowLeft as ArrowBack,
  Cloud,
  RefreshCw,
  UploadCloud,
  DownloadCloud,
  Terminal,
  CheckCircle2,
  ShieldCheck,
  Play,
  LogIn,
  LogOut,
  Plus,
  Trash2,
  AlertCircle,
  Check,
  Database,
} from 'lucide-react';
import {
  auth,
  onAuthStateChanged,
  User,
  CLOUD_SERVER_METADATA,
  pingMainCloudServer,
  signInWithMainServer,
  signOutFromMainServer,
  subscribeMaintenanceRecords,
  createCloudMaintenanceRecord,
  completeCloudMaintenanceRecord,
  deleteCloudMaintenanceRecord,
  syncAllLocalToCloud,
  downloadAllCloudToLocal,
  executeLiveCloudQuery,
  CloudMaintenanceRecord,
} from '../services/firebase';

interface CloudSqlScreenProps {
  onBack: () => void;
}

export const CloudSqlScreen: React.FC<CloudSqlScreenProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState(0);

  // Live Auth & Server Connection State
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [pingTime, setPingTime] = useState('-- ms');
  const [statusMessage, setStatusMessage] = useState('กำลังตรวจสอบการเชื่อมต่อเซิร์ฟเวอร์หลัก...');
  const [errorBanner, setErrorBanner] = useState('');

  // Live Maintenance Records from Main Cloud Server
  const [liveRecords, setLiveRecords] = useState<CloudMaintenanceRecord[]>([]);
  const [newBike, setNewBike] = useState('Honda Wave 110i');
  const [newService, setNewService] = useState('');
  const [newCost, setNewCost] = useState('150');
  const [newMileage, setNewMileage] = useState('14000');

  // SQL Console State (runs against live cloud collections)
  const [sqlQuery, setSqlQuery] = useState('SELECT * FROM maintenance_records ORDER BY date DESC;');
  const [queryRows, setQueryRows] = useState<Record<string, string | number>[]>([]);

  // 1. Track Firebase Auth state & run initial real server ping
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setAuthReady(true);
    });
    runLivePing();
    return () => unsubAuth();
  }, []);

  // 2. Attach real-time onSnapshot listener when user is authenticated
  useEffect(() => {
    if (!authReady || !currentUser) {
      setLiveRecords([]);
      return;
    }

    const unsubRecords = subscribeMaintenanceRecords(
      currentUser.uid,
      (records) => {
        setLiveRecords(records);
        setQueryRows(
          records.map((r) => ({
            id: r.id,
            bike: r.bike,
            service: r.service,
            cost: r.cost,
            mileage: r.mileage,
            date: r.date,
            status: r.status,
          }))
        );
      },
      (err) => {
        setErrorBanner(`ข้อผิดพลาดจากเซิร์ฟเวอร์: ${err.message}`);
      }
    );

    return () => unsubRecords();
  }, [authReady, currentUser]);

  const runLivePing = async () => {
    setIsLoading(true);
    setErrorBanner('');
    setStatusMessage('กำลังทดสอบเชื่อมต่อเซิร์ฟเวอร์หลัก Google Cloud...');
    try {
      const res = await pingMainCloudServer();
      setIsConnected(res.online);
      setPingTime(`${res.latencyMs} ms`);
      setStatusMessage(res.serverStatus);
    } catch (err: unknown) {
      setIsConnected(false);
      setStatusMessage('ไม่สามารถติดต่อเซิร์ฟเวอร์หลักได้');
      setErrorBanner(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setErrorBanner('');
    try {
      const user = await signInWithMainServer();
      setStatusMessage(`ยืนยันตัวตนสำเร็จ: ${user.email || user.uid}`);
      await runLivePing();
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    setErrorBanner('');
    try {
      await signOutFromMainServer();
      setStatusMessage('ออกจากระบบเซิร์ฟเวอร์หลักแล้ว');
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'ออกจากระบบไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSyncToCloud = async () => {
    setIsLoading(true);
    setErrorBanner('');
    try {
      const res = await syncAllLocalToCloud();
      setStatusMessage(
        `อัปโหลดขึ้นเซิร์ฟเวอร์หลักสำเร็จ (สินค้า ${res.productsSynced} รายการ, งานซ่อม ${res.recordsSynced} รายการ, ตั้งค่าไมล์ 1 รายการ)`
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'ซิงค์ข้อมูลไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadFromCloud = async () => {
    setIsLoading(true);
    setErrorBanner('');
    try {
      const res = await downloadAllCloudToLocal();
      setStatusMessage(
        `ดึงข้อมูลจริงจากเซิร์ฟเวอร์หลักสำเร็จ (สินค้า ${res.productsDownloaded} รายการ, งานซ่อม ${res.recordsDownloaded} รายการ)`
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'ดึงข้อมูลไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.trim()) return;
    setIsLoading(true);
    setErrorBanner('');
    try {
      const createdId = await createCloudMaintenanceRecord({
        bike: newBike,
        service: newService,
        cost: Number(newCost) || 0,
        mileage: Number(newMileage) || 0,
      });
      setNewService('');
      setStatusMessage(`บันทึกงานซ่อมลงเซิร์ฟเวอร์หลักสำเร็จ (ID: ${createdId})`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'บันทึกข้อมูลไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompleteRecord = async (recordId: string) => {
    setIsLoading(true);
    setErrorBanner('');
    try {
      await completeCloudMaintenanceRecord(recordId);
      setStatusMessage(`อัปเดตสถานะงานซ่อม ${recordId} เป็นเสร็จสิ้นบนเซิร์ฟเวอร์หลักแล้ว`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'อัปเดตสถานะไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    setIsLoading(true);
    setErrorBanner('');
    try {
      await deleteCloudMaintenanceRecord(recordId);
      setStatusMessage(`ลบรายการ ${recordId} ออกจากเซิร์ฟเวอร์หลักสำเร็จ`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'ลบข้อมูลไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunQuery = async (customSql?: string) => {
    const targetSql = customSql ?? sqlQuery;
    if (customSql) setSqlQuery(customSql);
    setIsLoading(true);
    setErrorBanner('');
    try {
      const res = await executeLiveCloudQuery(targetSql);
      setQueryRows(res.rows);
      setStatusMessage(res.message);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'รันคำสั่งคิวรีไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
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
              <Cloud className="w-4 h-4 text-blue-400" />
              <span>Cloud Database (เซิร์ฟเวอร์หลัก)</span>
            </h1>
            <p className="text-xs text-gray-400">
              เชื่อมต่อฐานข้อมูลจริง Google Cloud ({CLOUD_SERVER_METADATA.projectId})
            </p>
          </div>
        </div>

        {/* Auth Status Badge */}
        <div>
          {currentUser ? (
            <button
              onClick={handleSignOut}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-300 text-xs font-semibold transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>ออกจากระบบ</span>
            </button>
          ) : (
            <button
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>เข้าสู่ระบบ Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Error Alert Banner */}
      {errorBanner && (
        <div className="bg-red-950/60 border border-red-700/60 rounded-xl p-3 text-xs text-red-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="break-all">{errorBanner}</div>
        </div>
      )}

      {/* Auth Callout if not signed in */}
      {!currentUser && (
        <div className="bg-amber-950/40 border border-amber-700/50 rounded-2xl p-4 flex items-center justify-between gap-3 text-xs">
          <div>
            <div className="font-bold text-amber-300 text-sm">
              🔒 กรุณาเข้าสู่ระบบเพื่อซิงค์และจัดการข้อมูลบนเซิร์ฟเวอร์หลัก
            </div>
            <div className="text-gray-300 mt-0.5">
              ระบบความปลอดภัยของเซิร์ฟเวอร์หลักกำหนดให้ต้องยืนยันตัวตนด้วยบัญชี Google ก่อนอ่านหรือเขียนฐานข้อมูลจริง
            </div>
          </div>
          <button
            onClick={handleGoogleSignIn}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold shrink-0 transition-all"
          >
            เข้าสู่ระบบ
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        {['การเชื่อมต่อจริง', 'ซิงค์ & บันทึกงานซ่อม', 'Cloud Query Console'].map((name, idx) => (
          <button
            key={name}
            onClick={() => setActiveTab(idx)}
            className={`py-2 rounded-xl font-semibold transition-all ${
              activeTab === idx
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-[#1c1f26] text-gray-400 hover:text-white border border-[#2b303c]'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {/* Tab 0: การเชื่อมต่อจริง */}
      {activeTab === 0 && (
        <div className="space-y-4 text-xs">
          {/* Live Status Box */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                    isConnected
                      ? 'bg-green-600/20 border-green-500/30 text-green-400'
                      : 'bg-red-600/20 border-red-500/30 text-red-400'
                  }`}
                >
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-white text-sm">{statusMessage}</div>
                  <div className="text-gray-400 font-mono text-[11px]">
                    Latency จริง: {pingTime} • โครงการ: {CLOUD_SERVER_METADATA.projectId}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={runLivePing}
              disabled={isLoading}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'กำลังวัดค่า Ping จากเซิร์ฟเวอร์จริง...' : 'ทดสอบ Ping เซิร์ฟเวอร์หลัก (Live Server)'}</span>
            </button>
          </div>

          {/* Live Server Configuration Info (Read-Only from firebase-applet-config.json) */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-400" />
                <span>ข้อมูลเซิร์ฟเวอร์หลักที่เชื่อมต่ออยู่ (Live Config)</span>
              </h3>
              <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-400 border border-green-500/30 font-mono text-[10px]">
                PRODUCTION
              </span>
            </div>

            <div>
              <label className="block text-gray-400 mb-1">Google Cloud Project ID</label>
              <input
                type="text"
                readOnly
                value={CLOUD_SERVER_METADATA.projectId}
                className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-blue-300 font-mono outline-none"
              />
            </div>

            <div>
              <label className="block text-gray-400 mb-1">Database Instance ID (เซิร์ฟเวอร์หลัก)</label>
              <input
                type="text"
                readOnly
                value={CLOUD_SERVER_METADATA.databaseId}
                className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-green-300 font-mono text-[11px] outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-gray-400 mb-1">Auth Domain</label>
                <input
                  type="text"
                  readOnly
                  value={CLOUD_SERVER_METADATA.authDomain}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-gray-300 font-mono text-[11px] outline-none"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">ผู้ใช้งานที่เชื่อมต่ออยู่</label>
                <input
                  type="text"
                  readOnly
                  value={currentUser ? currentUser.email || currentUser.uid : 'ยังไม่ได้เข้าสู่ระบบ'}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono text-[11px] outline-none"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center gap-2 text-[11px] text-gray-400">
              <ShieldCheck className="w-4 h-4 text-green-400 shrink-0" />
              <span>
                ปกป้องด้วยกฎความปลอดภัย Zero-Trust Security Rules และเชื่อมต่อผ่านโปรโตคอล{' '}
                {CLOUD_SERVER_METADATA.protocol}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 1: ซิงค์ & บันทึกงานซ่อมจริง */}
      {activeTab === 1 && (
        <div className="space-y-4 text-xs">
          {/* Cloud Sync Card */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-white text-sm">ซิงค์ข้อมูลอู่กับเซิร์ฟเวอร์หลักแบบเรียลไทม์</h3>
            <p className="text-gray-400 leading-relaxed">
              อัปโหลดหรือดาวน์โหลดรายการสินค้า/ราคาอะไหล่ ข้อมูลแจ้งเตือนถ่ายน้ำมันเครื่อง และประวัติงานซ่อมระหว่างเครื่องกับฐานข้อมูลจริงบนเซิร์ฟเวอร์หลัก
            </p>

            <button
              onClick={handleSyncToCloud}
              disabled={isLoading || !currentUser}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <UploadCloud className="w-4 h-4" />
              <span>อัปโหลดข้อมูลทั้งหมดขึ้นเซิร์ฟเวอร์หลัก (Local &rarr; Main Cloud)</span>
            </button>

            <button
              onClick={handleDownloadFromCloud}
              disabled={isLoading || !currentUser}
              className="w-full py-2.5 rounded-xl bg-[#242833] hover:bg-[#2e3340] border border-[#373c4d] disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <DownloadCloud className="w-4 h-4 text-blue-400" />
              <span>ดึงข้อมูลจากเซิร์ฟเวอร์หลักลงเครื่อง (Main Cloud &rarr; Local)</span>
            </button>
          </div>

          {/* Add New Maintenance Record directly to Cloud DB */}
          <form
            onSubmit={handleCreateRecord}
            className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3"
          >
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-400" />
              <span>เพิ่มประวัติงานซ่อมใหม่ลงเซิร์ฟเวอร์หลักโดยตรง</span>
            </h3>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-gray-400 mb-1">รุ่นรถมอเตอร์ไซค์</label>
                <input
                  type="text"
                  value={newBike}
                  onChange={(e) => setNewBike(e.target.value)}
                  placeholder="เช่น Honda Wave 110i"
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">เลขไมล์ (กม.)</label>
                <input
                  type="number"
                  value={newMileage}
                  onChange={(e) => setNewMileage(e.target.value)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-gray-400 mb-1">รายการซ่อม / เซอร์วิส</label>
                <input
                  type="text"
                  value={newService}
                  onChange={(e) => setNewService(e.target.value)}
                  placeholder="เช่น เปลี่ยนถ่ายน้ำมันเครื่อง + ตั้งโซ่"
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-gray-400 mb-1">ราคา (บาท)</label>
                <input
                  type="number"
                  value={newCost}
                  onChange={(e) => setNewCost(e.target.value)}
                  className="w-full bg-[#121316] border border-[#2b303c] rounded-lg px-3 py-2 text-white font-mono outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || !currentUser || !newService.trim()}
              className="w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>บันทึกเข้าฐานข้อมูลเซิร์ฟเวอร์หลัก</span>
            </button>
          </form>

          {/* Live Records Stream List */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">
                รายการงานซ่อมบนเซิร์ฟเวอร์หลัก (Real-time Stream)
              </h3>
              <span className="text-gray-400 font-mono">{liveRecords.length} รายการ</span>
            </div>

            {liveRecords.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                {currentUser
                  ? 'ยังไม่มีประวัติงานซ่อมบนเซิร์ฟเวอร์ กดปุ่ม "อัปโหลดข้อมูลทั้งหมด" หรือเพิ่มรายการใหม่ด้านบน'
                  : 'เข้าสู่ระบบเพื่อดูข้อมูลจริงจากเซิร์ฟเวอร์หลัก'}
              </div>
            ) : (
              <div className="space-y-2">
                {liveRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="bg-[#121316] border border-[#2b303c] rounded-xl p-3 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{rec.bike}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                            rec.status === 'completed'
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                              : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                          }`}
                        >
                          {rec.status === 'completed' ? 'เสร็จสิ้น' : 'กำลังดำเนินการ'}
                        </span>
                      </div>
                      <div className="text-gray-300 mt-0.5">{rec.service}</div>
                      <div className="text-[11px] text-gray-500 font-mono mt-0.5">
                        ID: {rec.id} • ไมล์ {rec.mileage.toLocaleString()} กม. • {rec.date}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-green-400 text-sm">
                        ฿{rec.cost.toLocaleString()}
                      </span>
                      {rec.status !== 'completed' && (
                        <button
                          onClick={() => handleCompleteRecord(rec.id)}
                          title="ปิดงานซ่อม (ล็อกสถานะเสร็จสิ้น)"
                          className="p-1.5 rounded-lg bg-green-600/20 hover:bg-green-600/40 text-green-400 transition-colors"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteRecord(rec.id)}
                        title="ลบออกจากเซิร์ฟเวอร์"
                        className="p-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/40 text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 2: Cloud Query Console */}
      {activeTab === 2 && (
        <div className="space-y-4 text-xs">
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <h3 className="font-bold text-white text-sm flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-400" />
              <span>Live Cloud Query Console (ดึงข้อมูลจริงจากเซิร์ฟเวอร์หลัก)</span>
            </h3>

            {/* Preset Queries */}
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  handleRunQuery('SELECT * FROM maintenance_records ORDER BY date DESC;')
                }
                className="px-2.5 py-1 rounded-lg bg-[#121316] hover:bg-blue-600/20 border border-[#2b303c] text-blue-300 font-mono text-[11px]"
              >
                SELECT maintenance_records
              </button>
              <button
                type="button"
                onClick={() =>
                  handleRunQuery('SELECT * FROM workshop_products ORDER BY id ASC;')
                }
                className="px-2.5 py-1 rounded-lg bg-[#121316] hover:bg-blue-600/20 border border-[#2b303c] text-blue-300 font-mono text-[11px]"
              >
                SELECT workshop_products
              </button>
              <button
                type="button"
                onClick={() => handleRunQuery('SELECT * FROM oil_reminders;')}
                className="px-2.5 py-1 rounded-lg bg-[#121316] hover:bg-blue-600/20 border border-[#2b303c] text-blue-300 font-mono text-[11px]"
              >
                SELECT oil_reminders
              </button>
            </div>

            <textarea
              rows={3}
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              className="w-full bg-[#121316] border border-[#2b303c] rounded-xl p-3 text-white font-mono outline-none focus:border-blue-500"
            />

            <button
              onClick={() => handleRunQuery()}
              disabled={isLoading || !currentUser}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <Play className="w-4 h-4" />
              <span>รันคำสั่งคิวรีจากเซิร์ฟเวอร์หลัก (Execute Live Query)</span>
            </button>
          </div>

          {/* Dynamic Results Table */}
          <div className="bg-[#1c1f26] border border-[#2b303c] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">ผลลัพธ์จากเซิร์ฟเวอร์จริง (Live Result):</span>
              <span className="text-gray-400 font-mono">{queryRows.length} แถว</span>
            </div>

            {queryRows.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                ไม่มีข้อมูลแสดงผล (กดปุ่ม Execute Live Query หรืออัปโหลดข้อมูลขึ้นเซิร์ฟเวอร์ก่อน)
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono">
                  <thead className="bg-black/40 text-gray-400 font-sans border-b border-white/5">
                    <tr>
                      {Object.keys(queryRows[0]).map((colKey) => (
                        <th key={colKey} className="py-2 px-2.5 uppercase text-[11px]">
                          {colKey}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {queryRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-white/5">
                        {Object.entries(row).map(([colKey, val]) => (
                          <td
                            key={colKey}
                            className={`py-2 px-2.5 ${
                              colKey === 'id'
                                ? 'text-blue-400'
                                : colKey.toLowerCase().includes('cost') ||
                                  colKey.toLowerCase().includes('price')
                                ? 'text-green-400 font-bold'
                                : 'text-gray-200 font-sans'
                            }`}
                          >
                            {typeof val === 'number' &&
                            (colKey.toLowerCase().includes('cost') ||
                              colKey.toLowerCase().includes('price'))
                              ? `฿${val.toLocaleString()}`
                              : String(val)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
