# Smart English Book — Security Specification (Phase 0)

## Data Invariants
1. Books, Units, and QrLinks are publicly readable so printed textbook QR codes open immediately on any phone, even before login. Only verified Admins (`isAdmin()`) may create, update, or delete them.
2. User profiles (`/users/{userId}`) and PII/subscriptions (`/users/{userId}/private/info`) are strictly isolated to the owning user (`uid == request.auth.uid`) or Admin.
3. Students cannot self-assign `subscriptionPlan: 'institute'` or `'student'` on creation or modify subscription fields on update.
4. Quiz results and speaking logs are immutable after creation (owner can create/read; admin can read/delete).
5. All document IDs are validated with `^[a-zA-Z0-9_\-]+$` and bounded to `<= 128` chars.
6. Every timestamp field (`createdAt`, `updatedAt`, `grantedAt`) must match `request.time`.
7. Every write operation verifies `request.auth.token.email_verified == true`.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated write to `/units/ej1a-u1` -> DENIED
2. Non-admin student writing to `/books/book-1a` -> DENIED
3. Non-admin student remapping `/qrLinks/ej1a-u1` -> DENIED
4. Spoofed admin email with `email_verified: false` -> DENIED
5. Student creating `/users/{uid}/private/info` with `subscriptionPlan: 'institute'` -> DENIED
6. Student updating own `/users/{uid}/private/info` changing `subscriptionStatus` -> DENIED
7. Student reading another user's `/users/{otherUid}` or `/users/{otherUid}/private/info` -> DENIED
8. Shadow field injection (`isAdmin: true`) into `/users/{uid}` -> DENIED
9. Oversized 10KB string injected into `displayName` or `word` -> DENIED
10. Invalid document ID containing spaces or special characters (`../../etc`) -> DENIED
11. Client-forged `createdAt` timestamp not equal to `request.time` -> DENIED
12. Student mutating an existing `/users/{uid}/quizResults/{id}` score -> DENIED
