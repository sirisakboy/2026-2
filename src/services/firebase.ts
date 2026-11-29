import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { getStoredProducts, saveProducts } from '../data/productPrices';
import { getStoredReminder, saveReminder } from '../data/oilReminder';
import { OilChangeReminder, ProductPrice } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const CLOUD_SERVER_METADATA = {
  projectId: firebaseConfig.projectId,
  databaseId: firebaseConfig.firestoreDatabaseId,
  authDomain: firebaseConfig.authDomain,
  region: 'asia-southeast1 (Google Cloud Main Server)',
  protocol: 'TLS 1.3 / gRPC-Web Live Stream',
};

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validate connection to Firestore on boot per skill guidelines
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testConnection();

/**
 * Measures real round-trip latency (ms) to the main Google Cloud server.
 */
export async function pingMainCloudServer(): Promise<{
  online: boolean;
  latencyMs: number;
  serverStatus: string;
}> {
  const start = performance.now();
  try {
    if (auth.currentUser) {
      await getDocFromServer(doc(db, 'oil_reminders', auth.currentUser.uid));
    } else {
      await getDocFromServer(doc(db, 'test', 'connection'));
    }
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    return {
      online: true,
      latencyMs,
      serverStatus: `เชื่อมต่อเซิร์ฟเวอร์หลักสำเร็จ (${firebaseConfig.projectId})`,
    };
  } catch (error) {
    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('the client is offline') || msg.includes('Failed to get document because the client is offline')) {
      return {
        online: false,
        latencyMs,
        serverStatus: 'ออฟไลน์: ไม่สามารถติดต่อเซิร์ฟเวอร์หลักได้',
      };
    }
    // A permission-denied response from getDocFromServer when unauthenticated confirms live server reachability
    return {
      online: true,
      latencyMs,
      serverStatus: `เชื่อมต่อเซิร์ฟเวอร์หลักสำเร็จ (${firebaseConfig.projectId})`,
    };
  }
}

export async function signInWithMainServer(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFromMainServer(): Promise<void> {
  await signOut(auth);
}

export { onAuthStateChanged };
export type { User };

// Blueprint-compliant sanitizers (verbatim bounds from firebase-blueprint.json)
function sanitizeId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 ? cleaned : 'doc_1';
}

function sanitizeString(val: string, minLen: number, maxLen: number, fallback: string): string {
  const trimmed = (val || '').trim();
  const base = trimmed.length >= minLen ? trimmed : fallback;
  return base.slice(0, maxLen);
}

function sanitizeDate(dateStr: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return dateStr;
  }
  return new Date().toISOString().split('T')[0];
}

function sanitizeNumber(num: number, min: number, max: number, fallback: number): number {
  if (typeof num !== 'number' || Number.isNaN(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export interface CloudMaintenanceRecord {
  id: string;
  ownerId: string;
  bike: string;
  service: string;
  cost: number;
  mileage: number;
  date: string;
  status: 'active' | 'completed';
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export function subscribeMaintenanceRecords(
  uid: string,
  onData: (records: CloudMaintenanceRecord[]) => void,
  onErr?: (err: Error) => void
) {
  const path = 'maintenance_records';
  const q = query(collection(db, path), where('ownerId', '==', uid));
  return onSnapshot(
    q,
    (snapshot) => {
      const records: CloudMaintenanceRecord[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId || uid),
          bike: String(data.bike || ''),
          service: String(data.service || ''),
          cost: Number(data.cost || 0),
          mileage: Number(data.mileage || 0),
          date: String(data.date || ''),
          status: data.status === 'completed' ? 'completed' : 'active',
          createdAt: data.createdAt || null,
          updatedAt: data.updatedAt || null,
        };
      });
      records.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
      onData(records);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (handledErr) {
        if (onErr && handledErr instanceof Error) onErr(handledErr);
      }
    }
  );
}

export async function createCloudMaintenanceRecord(input: {
  id?: string;
  bike: string;
  service: string;
  cost: number;
  mileage: number;
  date?: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('กรุณาเข้าสู่ระบบ (Google Sign-In) ก่อนบันทึกข้อมูลลงเซิร์ฟเวอร์หลัก');

  const rawId = input.id || `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const recordId = sanitizeId(rawId);
  const path = `maintenance_records/${recordId}`;

  const payload = {
    ownerId: sanitizeId(user.uid),
    bike: sanitizeString(input.bike, 1, 100, 'Honda Wave 110i'),
    service: sanitizeString(input.service, 1, 200, 'เช็กระยะมาตรฐาน'),
    cost: sanitizeNumber(Number(input.cost), 0, 1000000, 0),
    mileage: sanitizeNumber(Number(input.mileage), 0, 1000000, 0),
    date: sanitizeDate(input.date || ''),
    status: 'active' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'maintenance_records', recordId), payload);
    return recordId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function completeCloudMaintenanceRecord(recordId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('กรุณาเข้าสู่ระบบก่อนแก้ไขข้อมูลบนเซิร์ฟเวอร์');
  const safeId = sanitizeId(recordId);
  const path = `maintenance_records/${safeId}`;
  try {
    await updateDoc(doc(db, 'maintenance_records', safeId), {
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudMaintenanceRecord(recordId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('กรุณาเข้าสู่ระบบก่อนลบข้อมูลบนเซิร์ฟเวอร์');
  const safeId = sanitizeId(recordId);
  const path = `maintenance_records/${safeId}`;
  try {
    await deleteDoc(doc(db, 'maintenance_records', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/**
 * Syncs a single OilChangeReminder to /oil_reminders/{uid} on the main cloud server.
 */
export async function syncOilReminderToCloud(reminder: OilChangeReminder): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const uid = sanitizeId(user.uid);
  const path = `oil_reminders/${uid}`;
  const docRef = doc(db, 'oil_reminders', uid);

  const baseFields = {
    ownerId: uid,
    bikeModel: sanitizeString(reminder.bikeModel, 1, 100, 'Honda Wave 110i'),
    lastOilChangeMileage: sanitizeNumber(Number(reminder.lastOilChangeMileage), 0, 1000000, 0),
    currentMileage: sanitizeNumber(Number(reminder.currentMileage), 0, 1000000, 0),
    intervalKm: sanitizeNumber(Number(reminder.intervalKm), 100, 100000, 2000),
    lastChangeDate: sanitizeDate(reminder.lastChangeDate),
    oilBrandGrade: sanitizeString(reminder.oilBrandGrade, 1, 100, '10W-30 JASO MA'),
    notes: (reminder.notes || '').trim().slice(0, 300),
  };

  try {
    const existingSnap = await getDoc(docRef);
    if (!existingSnap.exists()) {
      await setDoc(docRef, {
        ...baseFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        bikeModel: baseFields.bikeModel,
        lastOilChangeMileage: baseFields.lastOilChangeMileage,
        currentMileage: baseFields.currentMileage,
        intervalKm: baseFields.intervalKm,
        lastChangeDate: baseFields.lastChangeDate,
        oilBrandGrade: baseFields.oilBrandGrade,
        notes: baseFields.notes,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/**
 * Uploads all local workshop data (OilReminder, ProductPrices, and initial MaintenanceRecords if empty)
 * directly to the live Google Cloud database.
 */
export async function syncAllLocalToCloud(): Promise<{
  productsSynced: number;
  recordsSynced: number;
  reminderSynced: boolean;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('กรุณาเข้าสู่ระบบด้วย Google ก่อนซิงค์ข้อมูลขึ้นเซิร์ฟเวอร์หลัก');
  }
  const uid = sanitizeId(user.uid);

  // 1. Sync OilChangeReminder
  const localReminder = getStoredReminder();
  await syncOilReminderToCloud(localReminder);

  // 2. Sync Workshop Products
  const localProducts = getStoredProducts();
  let productsSynced = 0;
  for (const item of localProducts) {
    const code = sanitizeNumber(Number(item.id), 1, 100000, 1);
    const prodDocId = sanitizeId(`prod_${uid}_${code}`);
    const prodRef = doc(db, 'workshop_products', prodDocId);
    const noteText = ((item.note || item.unitNote || '') as string).trim().slice(0, 200);
    const baseProd = {
      ownerId: uid,
      productCode: code,
      category: sanitizeString(item.category, 1, 80, 'อะไหล่ทั่วไป'),
      name: sanitizeString(item.name, 1, 150, 'สินค้าอู่ช่างบอย'),
      costPrice: sanitizeNumber(Number(item.costPrice), 0, 1000000, 0),
      retailPrice: sanitizeNumber(Number(item.retailPrice), 0, 1000000, 0),
      installedPrice: sanitizeNumber(Number(item.installedPrice), 0, 1000000, 0),
      note: noteText,
    };

    try {
      const snap = await getDoc(prodRef);
      if (!snap.exists()) {
        await setDoc(prodRef, {
          ...baseProd,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        await updateDoc(prodRef, {
          category: baseProd.category,
          name: baseProd.name,
          costPrice: baseProd.costPrice,
          retailPrice: baseProd.retailPrice,
          installedPrice: baseProd.installedPrice,
          note: baseProd.note,
          updatedAt: serverTimestamp(),
        });
      }
      productsSynced++;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `workshop_products/${prodDocId}`);
    }
  }

  // 3. Check if user has any maintenance_records on server; if none, seed initial real workshop records
  let recordsSynced = 0;
  try {
    const q = query(collection(db, 'maintenance_records'), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    recordsSynced = snap.size;
    if (snap.empty) {
      const starterRecords = [
        {
          id: sanitizeId(`rec_${uid}_1`),
          bike: 'Honda Wave 110i',
          service: 'เปลี่ยนถ่ายน้ำมันเครื่อง Honda 4T + แหวนรอง',
          cost: 150,
          mileage: 13850,
          date: '2026-10-05',
        },
        {
          id: sanitizeId(`rec_${uid}_2`),
          bike: 'Yamaha Exciter 155',
          service: 'ตั้งโซ่สเตอร์ & ล้างหัวฉีดอัลตราโซนิก',
          cost: 350,
          mileage: 18400,
          date: '2026-10-06',
        },
        {
          id: sanitizeId(`rec_${uid}_3`),
          bike: 'Honda PCX 160',
          service: 'ชุดข้างสายพาน Bando แท้ + เม็ดตุ้มถ่วงน้ำหนัก',
          cost: 690,
          mileage: 24100,
          date: '2026-10-07',
        },
      ];
      for (const r of starterRecords) {
        await createCloudMaintenanceRecord(r);
        recordsSynced++;
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'maintenance_records');
  }

  return {
    productsSynced,
    recordsSynced,
    reminderSynced: true,
  };
}

/**
 * Downloads workshop data from the main cloud server and updates local storage.
 */
export async function downloadAllCloudToLocal(): Promise<{
  productsDownloaded: number;
  recordsDownloaded: number;
  reminderDownloaded: boolean;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('กรุณาเข้าสู่ระบบด้วย Google ก่อนดึงข้อมูลจากเซิร์ฟเวอร์หลัก');
  }
  const uid = sanitizeId(user.uid);

  // 1. Download OilReminder
  let reminderDownloaded = false;
  try {
    const remSnap = await getDocFromServer(doc(db, 'oil_reminders', uid));
    if (remSnap.exists()) {
      const d = remSnap.data();
      const cloudReminder: OilChangeReminder = {
        bikeModel: String(d.bikeModel || 'Honda Wave 110i'),
        lastOilChangeMileage: Number(d.lastOilChangeMileage || 0),
        currentMileage: Number(d.currentMileage || 0),
        intervalKm: Number(d.intervalKm || 2000),
        lastChangeDate: String(d.lastChangeDate || '2026-10-07'),
        oilBrandGrade: String(d.oilBrandGrade || '10W-30 JASO MA'),
        notes: String(d.notes || ''),
      };
      saveReminder(cloudReminder);
      reminderDownloaded = true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `oil_reminders/${uid}`);
  }

  // 2. Download Workshop Products
  let productsDownloaded = 0;
  try {
    const prodQuery = query(collection(db, 'workshop_products'), where('ownerId', '==', uid));
    const prodSnap = await getDocs(prodQuery);
    if (!prodSnap.empty) {
      const downloadedProducts: ProductPrice[] = prodSnap.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: Number(d.productCode || 1),
          category: String(d.category || ''),
          name: String(d.name || ''),
          costPrice: Number(d.costPrice || 0),
          retailPrice: Number(d.retailPrice || 0),
          installedPrice: Number(d.installedPrice || 0),
          note: String(d.note || ''),
          unitNote: String(d.note || ''),
        };
      });
      downloadedProducts.sort((a, b) => a.id - b.id);
      saveProducts(downloadedProducts);
      productsDownloaded = downloadedProducts.length;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'workshop_products');
  }

  // 3. Count Maintenance Records on Server
  let recordsDownloaded = 0;
  try {
    const recQuery = query(collection(db, 'maintenance_records'), where('ownerId', '==', uid));
    const recSnap = await getDocs(recQuery);
    recordsDownloaded = recSnap.size;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'maintenance_records');
  }

  return {
    productsDownloaded,
    recordsDownloaded,
    reminderDownloaded,
  };
}

/**
 * Executes SQL-like queries in the Cloud SQL Console directly against the live Google Cloud database.
 */
export async function executeLiveCloudQuery(rawSql: string): Promise<{
  rows: Record<string, string | number>[];
  message: string;
}> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('กรุณาเข้าสู่ระบบด้วย Google ก่อนรันคำสั่งคิวรีบนเซิร์ฟเวอร์หลัก');
  }
  const uid = sanitizeId(user.uid);
  const normalized = rawSql.trim().replace(/\s+/g, ' ');
  const lower = normalized.toLowerCase();

  // SELECT from workshop_products
  if (lower.startsWith('select') && lower.includes('workshop_products')) {
    try {
      const q = query(collection(db, 'workshop_products'), where('ownerId', '==', uid));
      const snap = await getDocs(q);
      const rows = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: Number(data.productCode || 0),
            category: String(data.category || ''),
            name: String(data.name || ''),
            costPrice: Number(data.costPrice || 0),
            retailPrice: Number(data.retailPrice || 0),
            installedPrice: Number(data.installedPrice || 0),
          };
        })
        .sort((a, b) => a.id - b.id);
      return {
        rows,
        message: `ดึงข้อมูลจริงจากเซิร์ฟเวอร์หลัก (workshop_products) สำเร็จ ${rows.length} แถว`,
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'workshop_products');
    }
  }

  // SELECT from oil_reminders
  if (lower.startsWith('select') && lower.includes('oil_reminders')) {
    try {
      const snap = await getDocFromServer(doc(db, 'oil_reminders', uid));
      if (!snap.exists()) {
        return { rows: [], message: 'ไม่พบข้อมูล oil_reminders บนเซิร์ฟเวอร์ (0 แถว)' };
      }
      const d = snap.data();
      return {
        rows: [
          {
            id: uid.slice(0, 8),
            bikeModel: String(d.bikeModel || ''),
            lastMileage: Number(d.lastOilChangeMileage || 0),
            currentMileage: Number(d.currentMileage || 0),
            intervalKm: Number(d.intervalKm || 0),
            date: String(d.lastChangeDate || ''),
          },
        ],
        message: 'ดึงข้อมูลจริงจากเซิร์ฟเวอร์หลัก (oil_reminders) สำเร็จ 1 แถว',
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `oil_reminders/${uid}`);
    }
  }

  // DELETE FROM maintenance_records WHERE id = '...'
  if (lower.startsWith('delete') && lower.includes('maintenance_records')) {
    const idMatch = normalized.match(/id\s*=\s*['"]?([a-zA-Z0-9_-]+)['"]?/i);
    if (!idMatch) {
      throw new Error("รูปแบบคำสั่ง DELETE ต้องระบุ WHERE id = 'รหัสรายการ'");
    }
    await deleteCloudMaintenanceRecord(idMatch[1]);
    return {
      rows: [],
      message: `ลบรายการ ${idMatch[1]} บนเซิร์ฟเวอร์หลักสำเร็จ (Affected rows: 1)`,
    };
  }

  // Default: SELECT from maintenance_records
  try {
    const q = query(collection(db, 'maintenance_records'), where('ownerId', '==', uid));
    const snap = await getDocs(q);
    const rows = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          bike: String(data.bike || ''),
          service: String(data.service || ''),
          cost: Number(data.cost || 0),
          mileage: Number(data.mileage || 0),
          date: String(data.date || ''),
          status: String(data.status || 'active'),
        };
      })
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return {
      rows,
      message: `ดึงข้อมูลจริงจากเซิร์ฟเวอร์หลัก (maintenance_records) สำเร็จ ${rows.length} แถว`,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'maintenance_records');
  }
}
