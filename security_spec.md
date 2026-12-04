# Security Specification — Rádio RNC Uberaba Firestore Rules

## 1. Data Invariants

1. **Default Deny**: All unspecified Firestore paths deny read and write (`match /{document=**} { allow read, write: if false; }`).
2. **Verified Admin Gate**: Only authenticated users with `request.auth.token.email_verified == true` who either match the bootstrapped owner email (`camillasites@gmail.com`) or have a valid document in `/admins/{uid}` may mutate portal configuration, channels, buttons, links, schedule, slides, ads, posts, services, or read/manage private bookings.
3. **PII Isolation (Split Collection)**: `/bookings/{bookingId}` contains client PII (`clientName`, `phone`, `email`, `notes`) and is strictly readable (`get`/`list`), updatable, and deletable ONLY by verified admins. Public visitors only read `/bookedSlots/{slotId}` which contains zero PII (`date`, `time`, `bookingId`, `active`).
4. **Atomic Booking Creation**: Creating a `/bookedSlots/{slotId}` marker requires the referenced `/bookings/{bookingId}` document to exist after the batch (`existsAfter`), and creating a `/bookings/{bookingId}` requires `status == 'pendente'`, valid referenced service (`exists(/databases/$(database)/documents/services/$(incoming().serviceId))`), and server-enforced timestamps (`createdAt == request.time`, `updatedAt == request.time`).
5. **Draft Protection on Blog Posts**: Public `get` and `list` queries on `/posts/{postId}` only expose documents where `resource.data.published == true`. Unpublished drafts are restricted to verified admins.
6. **Strict Schema & Bounds**: Every write validates document ID format (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars), strict key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), explicit type checks, and string/list size limits.
7. **Terminal State Locking**: Once a booking reaches `concluido` or `cancelado`, only verified admins may alter it; public users can never update or delete bookings.
8. **No Self-Privilege Escalation**: Users cannot create or modify `/admins/{uid}` documents unless already a verified admin.

## 2. The "Dirty Dozen" Adversarial Payloads (All Must Return PERMISSION_DENIED)

1. **Unauthenticated SiteConfig Tampering**: Anonymous `UPDATE /siteConfig/main` changing `palette.primary` to `#000000`.
2. **Unverified Email Admin Spoof**: Authenticated user with `email: "camillasites@gmail.com"` and `email_verified: false` attempting `UPDATE /siteConfig/main`.
3. **Admin Self-Promotion**: Regular verified user attempting `CREATE /admins/{theirUid}` with `{ email, role: "admin", createdAt: request.time }`.
4. **PII Scraping on Bookings**: Unauthenticated or non-admin authenticated user attempting `GET /bookings/bk-101` or `LIST /bookings`.
5. **Booking Status Shortcutting**: Public user attempting `CREATE /bookings/bk-evil` with `status: "confirmado"` instead of `"pendente"`.
6. **Shadow Field Injection on Booking**: Public user attempting `CREATE /bookings/bk-shadow` including extra key `isAdminApproved: true`.
7. **Orphaned Booking Service Reference**: Public user attempting `CREATE /bookings/bk-orphan` referencing nonexistent `serviceId: "srv-does-not-exist"`.
8. **Client Timestamp Forgery**: Public user attempting `CREATE /bookings/bk-time` with backdated `createdAt: "2020-01-01"`.
9. **ID Poisoning Attack**: Public user attempting `CREATE /bookings/../../admins/evil` or a 200-char document ID.
10. **Denial-of-Wallet String Bloat**: Public user attempting `CREATE /bookings/bk-bloat` with a 50,000-character `notes` field.
11. **Draft Blog Post Leak**: Public user attempting `GET` or `LIST /posts` returning a post where `published == false`.
12. **Orphaned BookedSlot Spam**: Public user attempting `CREATE /bookedSlots/2026-12-05_11-00` without atomically creating the corresponding `/bookings/{bookingId}` document.
