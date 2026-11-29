/**
 * Phase 0.3 Security Rule Test Specification (Dirty Dozen Verification)
 * Verifies that all 12 adversarial payloads defined in security_spec.md return PERMISSION_DENIED.
 */

export interface SecurityTestCase {
  id: number;
  name: string;
  collection: string;
  docId: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Write',
    collection: 'maintenance_records',
    docId: 'rec_1',
    operation: 'create',
    auth: null,
    payload: { ownerId: 'user_1', bike: 'Wave 110i', service: 'Oil', cost: 150, mileage: 1000, date: '2026-10-07', status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Spoof',
    collection: 'maintenance_records',
    docId: 'rec_1',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: false },
    payload: { ownerId: 'user_1', bike: 'Wave 110i', service: 'Oil', cost: 150, mileage: 1000, date: '2026-10-07', status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Identity Spoofing on Create',
    collection: 'maintenance_records',
    docId: 'rec_1',
    operation: 'create',
    auth: { uid: 'attacker_uid', email_verified: true },
    payload: { ownerId: 'victim_uid', bike: 'Wave 110i', service: 'Oil', cost: 150, mileage: 1000, date: '2026-10-07', status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Shadow Field Injection on Create',
    collection: 'maintenance_records',
    docId: 'rec_1',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    payload: { ownerId: 'user_1', bike: 'Wave 110i', service: 'Oil', cost: 150, mileage: 1000, date: '2026-10-07', status: 'active', isVerified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Update',
    collection: 'workshop_products',
    docId: 'prod_1',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    payload: { retailPrice: 200, ghostField: 'hacked' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Path ID Poisoning',
    collection: 'maintenance_records',
    docId: 'invalid$id!with*spaces',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    payload: { ownerId: 'user_1', bike: 'Wave 110i', service: 'Oil', cost: 150, mileage: 1000, date: '2026-10-07', status: 'active' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Value Poisoning on Update',
    collection: 'maintenance_records',
    docId: 'rec_1',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    payload: { cost: -9999 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Denial-of-Wallet Oversized String',
    collection: 'workshop_products',
    docId: 'prod_1',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    payload: { ownerId: 'user_1', productCode: 1, category: 'Oil', name: 'A'.repeat(5000), costPrice: 100, retailPrice: 150, installedPrice: 180, note: '' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Immortal Field Tampering',
    collection: 'maintenance_records',
    docId: 'rec_1',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    payload: { ownerId: 'another_user' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client Timestamp Forgery',
    collection: 'oil_reminders',
    docId: 'user_1',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    payload: { currentMileage: 15000, updatedAt: '1999-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Terminal State Bypass',
    collection: 'maintenance_records',
    docId: 'completed_rec_1',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    payload: { cost: 50 },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Cross-Tenant Read Scraping',
    collection: 'oil_reminders',
    docId: 'victim_user_uid',
    operation: 'get',
    auth: { uid: 'attacker_user_uid', email_verified: true },
    expectedResult: 'PERMISSION_DENIED',
  },
];
