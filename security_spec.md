# Security Specification — Hauzral Technologies

## Data Invariants
1. A user profile at `/users/{userId}` can only be read, created, or updated by the verified user whose `request.auth.uid == userId` (or an admin for read). Users cannot self-assign admin roles.
2. A client project at `/projects/{projectId}` must always belong to the verified authenticated creator (`ownerId == request.auth.uid`), start in `stageStatus == 'Discovery'`, and keep `ownerId` and `createdAt` immutable.
3. Only the project owner or an admin can `get`, `list`, or `delete` a project. Owners cannot alter `stageStatus` or `stages`; only verified admins can advance delivery stages.
4. Once a project reaches `stageStatus == 'Deployment'`, non-admin owners cannot mutate it.
5. Contact inquiries at `/contacts/{contactId}` allow public `create` with strict field/size/timestamp validation, while `get`, `list`, `update`, and `delete` are strictly restricted to verified admins.
6. The `/admins/{adminId}` collection is strictly read-only for the matching UID and denies all client writes.

## Adversarial Payloads Tested ("Dirty Dozen")
1. Creating `/users/otherUid` with `uid: "otherUid"` while signed in as `attacker` -> DENIED.
2. Creating `/users/me` with ghost field `role: "admin"` -> DENIED (`hasOnly`).
3. Updating `/users/me` changing `uid` or `createdAt` -> DENIED (immutable fields).
4. Reading `/users/victimUid` as another signed-in user -> DENIED (PII isolation).
5. Creating `/projects/proj1` with `ownerId: "victimUid"` -> DENIED (identity integrity).
6. Creating `/projects/proj1` directly with `stageStatus: "Deployment"` -> DENIED (initial state gate).
7. Creating `/projects/proj1` with client-forged `createdAt` timestamp -> DENIED (`request.time`).
8. Updating `/projects/proj1` as owner to change `stageStatus` or `stages` -> DENIED (`affectedKeys`).
9. Updating `/projects/proj1` with invalid document ID containing spaces or >128 chars -> DENIED (`isValidId`).
10. Calling `list` on `/projects` without `where('ownerId', '==', uid)` as non-admin -> DENIED (query enforcer).
11. Reading or listing `/contacts` as an unauthenticated user or non-admin client -> DENIED (PII isolation).
12. Creating `/admins/attackerUid` to escalate privileges -> DENIED (default-deny writes).
