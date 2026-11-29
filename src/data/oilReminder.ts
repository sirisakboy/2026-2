import { OilChangeReminder } from '../types';

export const DEFAULT_REMINDER: OilChangeReminder = {
  bikeModel: 'Honda Wave 110i',
  lastOilChangeMileage: 12000,
  currentMileage: 13850,
  intervalKm: 2000,
  lastChangeDate: '2026-08-15',
  oilBrandGrade: '10W-30 JASO MA',
  notes: 'เปลี่ยนแหวนรองถ่ายน้ำมันเครื่องด้วย'
};

const STORAGE_KEY = 'motorboy_oil_reminder_v1';

export function getStoredReminder(): OilChangeReminder {
  if (typeof window === 'undefined') return DEFAULT_REMINDER;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_REMINDER));
      return DEFAULT_REMINDER;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_REMINDER;
  }
}

export function saveReminder(reminder: OilChangeReminder) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reminder));
  } catch (e) {
    console.error('Failed to save reminder', e);
  }
}

export function calculateReminderStats(reminder: OilChangeReminder) {
  const nextDueMileage = reminder.lastOilChangeMileage + reminder.intervalKm;
  const kmDrivenSinceLastChange = Math.max(0, reminder.currentMileage - reminder.lastOilChangeMileage);
  const kmRemaining = nextDueMileage - reminder.currentMileage;
  const progressFraction = reminder.intervalKm > 0
    ? Math.min(1, Math.max(0, kmDrivenSinceLastChange / reminder.intervalKm))
    : 1;
  const isDue = reminder.currentMileage >= nextDueMileage;
  const isNearDue = !isDue && kmRemaining <= reminder.intervalKm * 0.2;

  return {
    nextDueMileage,
    kmDrivenSinceLastChange,
    kmRemaining,
    progressFraction,
    isDue,
    isNearDue
  };
}
