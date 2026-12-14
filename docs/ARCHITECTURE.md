# ROOT DENT — System Architecture

## 1. Overview

A single Cloudflare Worker serves the React SPA (static assets), the Hono REST API (`/api/*`) and the WebSocket upgrade (`/ws/*`).

```
Browser (React SPA)
  /              staff dashboard (auth required)
  /appointment   public booking
  /display       public TV screen (display-token required)
        │  HTTPS / WSS
        ▼
Cloudflare Worker (Hono)
  ├─ /api/*   REST: auth, RBAC, validation, audit
  ├─ /ws/staff, /ws/display   → Durable Object ClinicHub
  ├─ D1  (DB)       source of truth
  ├─ R2  (FILES)    private X-rays, documents, prescription PDFs
  └─ R2  (BACKUPS)  scheduled D1 exports
```

## 2. Key decisions

| Topic | Decision |
|---|---|
| Source of truth | D1. The Durable Object only broadcasts events; it stores no data. |
| Real-time recovery | On reconnect (exponential backoff) or missed heartbeat the client refetches state from REST. |
| Atomic booking | `db.batch([...])` (atomic in D1) + partial UNIQUE index on `(doctor_id, slot_start)` for active appointments. Conflict → HTTP 409 "slot taken". |
| Token numbers | Per doctor per day, via a counter row updated with `UPDATE ... RETURNING`. |
| Passwords | PBKDF2-SHA256 (WebCrypto), per-user salt, stored with iteration count. |
| Sessions | Random 32-byte token; only its SHA-256 hash is stored in D1; HttpOnly + Secure + SameSite=Lax cookie. |
| Files | Uploaded through the Worker, validated (MIME allow-list, size cap), stored in private R2, served only via permission-checked route. |
| Prescription PDF | Generated client-side from the A4/compact print layout; optional copy stored in R2. |
| WhatsApp | `wa.me` click-to-chat links from templates. UI never claims delivery. A `MessagingProvider` interface allows the Cloud API later. |
| i18n | Central `translations/bn.ts` + `en.ts`; language saved on `users.language`. |
| Display privacy | Display token (hash in `display_tokens`, revocable). Display payload contains token number, status and optionally first name only. |

## 3. Request flow: online booking

1. Public form loads doctors and slots from `GET /api/public/slots` (no patient data).
2. `POST /api/public/appointments` — Turnstile verified, input validated (Zod), rate limited.
3. Worker builds one `db.batch()`: insert appointment → allocate token → insert queue entry → insert notification → insert audit log.
4. Unique-index violation → 409; client asks the patient to pick another slot.
5. On success the Worker calls `ClinicHub` (`/broadcast`) with `appointment.created` and `queue.updated`.
6. Staff dashboards and the doctor's view update; the TV display receives the sanitized queue.

## 4. Real-time design

- One Durable Object instance (`ClinicHub`, single clinic) holds hibernatable WebSockets tagged `staff` or `display`.
- Staff sockets: authenticated by session cookie at upgrade time; receive full events.
- Display sockets: authenticated by display token; receive only sanitized `display.queue` events.
- Heartbeat ping every 25 s; client reconnects with backoff (1 s → 30 s) and refetches via REST.
- Revoking a display token closes its sockets.

## 5. Roles and permissions

Roles: `super_admin`, `doctor`, `receptionist`, `assistant`. Roles map to default permission sets; `user_permissions` stores per-user grants/denials. Every route declares the permission it needs (e.g. `patients.read`, `queue.manage`) and middleware enforces it server-side. Doctors are limited to their assigned patients unless granted `patients.read_all`.

## 6. Security architecture

- Turnstile on login and public booking; rate limiting on auth and public endpoints.
- Zod validation on every input; parameterized queries only.
- Audit log for create/update/delete/login/export on sensitive entities.
- Public endpoints return no PII beyond what the caller just submitted. Booking status lookup requires booking ID + phone.
- Security headers (CSP, HSTS, X-Content-Type-Options, frame-ancestors none) set by Worker middleware.
- Secrets only via `wrangler secret`; none in frontend code.
- Backup: Cron Trigger exports D1 to the backup R2 bucket; D1 Time Travel for restore; R2 object versioning. Details in `docs/BACKUP.md` (Phase 11).

## 7. Database relationships

```
roles 1─* users 1─1 doctors 1─* doctor_schedules
                │  └1─* doctor_availability
                1─1 staff
users *─* permissions (user_permissions)
patients 1─* patient_medical_history
         1─* patient_documents
         1─* appointments *─1 doctors
         1─* prescriptions *─1 doctors ; 1─* prescription_medicines
         1─* dental_treatments *─1 doctors ; 1─* tooth_records
         1─* payments (optionally → dental_treatments)
appointments 1─0..1 queue_entries (active uniqueness)
clinic_settings, message_templates, notifications, display_tokens, audit_logs
```

Constraints:
- `UNIQUE(doctor_id, slot_start) WHERE status IN ('confirmed','arrived')`
- `UNIQUE(appointment_id) WHERE status IN ('waiting','visiting')`
- `UNIQUE(doctor_id, queue_date, token_no)`
- Indexes: patients(phone), patients(patient_code), queue_entries(doctor_id, queue_date, position), appointments(doctor_id, slot_start).

## 8. Phase map

| Phase | Output |
|---|---|
| 1 | This scaffold, theme, i18n, app shell, Worker skeleton |
| 2 | Migrations, auth, roles, permissions, ClinicHub skeleton |
| 3 | Dashboard, doctors, staff |
| 4 | Patients |
| 5 | Prescriptions, tooth chart |
| 6 | WhatsApp |
| 7 | Booking + doctor schedules |
| 8 | Queue |
| 9 | TV display |
| 10 | i18n polish, notifications, security, tests |
| 11 | Deployment, backup, docs |
