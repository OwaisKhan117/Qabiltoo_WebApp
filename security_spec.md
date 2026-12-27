# Qabiltoo Firestore Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict PII Isolation**: `email`, `phone`, `waliPhone` reside exclusively in `/users/{userId}/private/{docId}` and may NEVER be read or listed by other members.
2. **Identity Integrity**: Client writes must never forge `uid`, `ownerId`, `userId`, or `fromUid` (`== request.auth.uid`), and every standard write requires `request.auth.token.email_verified == true`.
3. **No Self-Assigned Privileges**: `/users/{userId}` restricts `role == "member"` and `/users/{userId}/private/{docId}` restricts `membershipStatus == "FREE"` on client create; `/admins/{userId}` is read-only for the admin user and strictly client-unwritable.
4. **Master Gate & Existence Checks**: Subcollections under `/users/{userId}` check `exists(/databases/$(database)/documents/users/$(userId))`. `shortlists` and `proposals` verify target `/profiles/{id}` exists on creation.
5. **Terminal State Locking**: Once a `/proposals/{proposalId}` reaches `ACCEPTED` or `DECLINED`, non-admin clients cannot alter its status.
6. **Temporal Integrity**: All `createdAt` and `updatedAt` timestamps must equal `request.time`, and `createdAt` / ownership fields are immutable after creation.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Email Spoof**: `{ "uid": "u1", "role": "member", "displayName": "Fake", "createdAt": "<request.time>", "updatedAt": "<request.time>" }` with `email_verified: false`.
2. **Self-Assigned Admin Role**: `{ "uid": "u1", "role": "admin", "displayName": "Attacker", "createdAt": "<request.time>", "updatedAt": "<request.time>" }` at `/users/u1`.
3. **Shadow/Ghost Field Injection**: `{ "uid": "u1", "role": "member", "displayName": "Test", "isAdmin": true, "createdAt": "<request.time>", "updatedAt": "<request.time>" }`.
4. **Cross-Owner PII Read**: Authenticated user `u2` performing `get` or `list` on `/users/u1/private/contact`.
5. **Blanket List Query Scrape**: Authenticated user `u2` querying `/users/u1/notes` or listing `/proposals` without `fromUid`/`toUid` scoping.
6. **Self-Upgraded Membership Tier**: Writing `"membershipTier": "Unlimited"` on `/profiles/u1` create or update by non-admin owner.
7. **Proposal Sender Forgery**: User `u2` creating `/proposals/p1` with `fromUid: "u1"`, `toUid: "u3"`, `status: "PENDING"`.
8. **Proposal Terminal State Tampering**: Sender `u1` updating `/proposals/p1` from `DECLINED` back to `ACCEPTED`.
9. **ID Poisoning**: Creating `/profiles/` with 200-character or special-character document ID.
10. **Denial of Wallet String Overflow**: Updating `/profiles/u1` with a 50,000-character `bio`.
11. **Backdated Timestamp Spoofing**: Creating `/users/u1/notes/n1` with client-supplied past timestamp instead of `request.time`.
12. **Orphaned Proposal Target**: Creating `/proposals/p2` referencing non-existent `toUid: "ghost_uid"` where `/profiles/ghost_uid` does not exist.
