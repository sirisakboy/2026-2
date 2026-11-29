# Security Specification (`security_spec.md`)

## 1. Data Invariants

1. **Default-Deny Global Safety Net**: Any path not explicitly matched in `/databases/{database}/documents` is unconditionally denied (`allow read, write: if false;`).
2. **Verified Identity Invariant**: All write operations (`create`, `update`, `delete`) across `/maintenance_records/{recordId}`, `/workshop_products/{productId}`, and `/oil_reminders/{userId}` require `request.auth != null && request.auth.token.email_verified == true`.
3. **Ownership Invariant**:
   - Every document in `maintenance_records`, `workshop_products`, and `oil_reminders` must contain `ownerId == request.auth.uid`.
   - For `/oil_reminders/{userId}`, the path variable `{userId}` must also strictly equal `request.auth.uid`.
   - `ownerId` and `createdAt` are immortal (immutable) after creation (`incoming().ownerId == existing().ownerId && incoming().createdAt == existing().createdAt`).
4. **Query Enforcer Invariant**: All `get` and `list` operations must verify `resource.data.ownerId == request.auth.uid` so clients cannot read or list documents belonging to other users.
5. **Path ID Hardening**: All single-document operations (`get`, `create`, `update`, `delete`) validate path IDs with `isValidId(id)` (`id is string && id.size() >= 1 && id.size() <= 128 && id.matches('^[a-zA-Z0-9_\\-]+$')`).
6. **Strict Schema & Volumetric Bounds**: All strings enforce `.size()` and regex constraints matching `firebase-blueprint.json`. No shadow/unexpected fields are allowed (`hasAll` + `hasOnly` on create/validation, `affectedKeys().hasOnly(...)` on update).
7. **Temporal Integrity**: `createdAt` and `updatedAt` must equal server time `request.time` on creation, and `updatedAt == request.time` on update.
8. **Terminal State Locking**: Once a `MaintenanceRecord` has `status == 'completed'`, subsequent updates to that document are denied (`existing().status != 'completed'`).

---

## 2. The "Dirty Dozen" Payloads

1. **Unauthenticated Write**: Creating a `maintenance_records` document with `request.auth == null`.
2. **Unverified Email Spoof**: Creating a `maintenance_records` document where `request.auth.token.email_verified == false`.
3. **Identity Spoofing on Create**: Creating a `maintenance_records` document with `ownerId: "victim-uid"` when authenticated as `"attacker-uid"`.
4. **Shadow/Ghost Field Injection on Create**: Sending `{ ..., isAdmin: true }` to `maintenance_records`.
5. **Shadow/Ghost Field Injection on Update**: Updating `workshop_products` with an extra field `{ ..., internalDiscount: 99 }`.
6. **Path ID Poisoning**: Creating a document at `/maintenance_records/invalid$id!with*bad^chars` or > 128 chars.
7. **Value Poisoning on Update**: Updating `cost` in `maintenance_records` with a string `"free"` or negative number `-500`.
8. **Denial-of-Wallet Oversized String**: Creating a `workshop_products` document with `name` of 5,000 characters (exceeds `maxLength: 150`).
9. **Immortal Field Tampering**: Updating `createdAt` or `ownerId` on an existing `maintenance_records` document.
10. **Client Timestamp Forgery**: Creating or updating a document with a forged past/future `updatedAt` timestamp (`updatedAt != request.time`).
11. **Terminal State Bypass**: Attempting to update `cost` or `service` on a `maintenance_records` document whose existing `status` is already `'completed'`.
12. **Cross-Tenant List/Get Scraping**: Querying `maintenance_records` or `oil_reminders/otherUserUid` without `resource.data.ownerId == request.auth.uid`.
