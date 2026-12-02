## FurEver Care – Key Test Cases (Short Version)

This is a **condensed** set of the most important manual test cases for viva / documentation.

---

### 1. User Authentication

**TC-01 – Register (valid)**  
- **Steps**: Open site → Register → enter valid username, email, strong password, 10‑digit phone → submit.  
- **Expected**: User created, success message, user logged in.

**TC-02 – Login (valid)**  
- **Steps**: Open login → enter correct email & password → submit.  
- **Expected**: Login success, user redirected to homepage/profile.

**TC-03 – Login (wrong password + OTP flow)**  
- **Steps**: Enter correct email but wrong password → submit.  
- **Expected**: System shows OTP flow message and sends OTP to email.  

**TC-04 – Forgot password with OTP**  
- **Steps**: Click “Forgot password” → enter registered email → receive OTP → enter OTP → set new password.  
- **Expected**: OTP verified, password changed, user can login with new password only.

---

### 2. Admin Authentication

**TC-05 – Admin login with hard‑coded credentials**  
- **Steps**: Go to `/admin/login` → enter email `karansawant.web@gmail.com` and password `Karan@ken@2006` → submit.  
- **Expected**: Admin logged in, redirected to `/admin/dashboard`.

**TC-06 – Admin login with wrong credentials**  
- **Steps**: Enter wrong email or password.  
- **Expected**: Error “Invalid Admin Credentials”, stay on login page.

**TC-07 – Normal user cannot access admin route**  
- **Steps**: Login as normal user → manually open `/admin/dashboard`.  
- **Expected**: Access denied / redirected to admin login.

---

### 3. Appointment Booking (User)

**TC-08 – Book appointment (today, future time)**  
- **Steps**: Login → open booking modal → select service, today’s date, time after current time, valid phone → optional UPI reference → submit.  
- **Expected**: Appointment created with status `pending`, shown in user profile.

**TC-09 – Prevent past time for today**  
- **Steps**: Try to book today with time earlier than current time.  
- **Expected**: Time slots before “now” are not selectable, or validation error shown.

**TC-10 – Cancel own appointment**  
- **Steps**: In profile → appointments tab → choose `pending/confirmed` appointment → click `Cancel`.  
- **Expected**: Status changes to `cancelled`, disappears from pending list, user gets email; admin dashboard shows updated status.

**TC-11 – Reschedule own appointment**  
- **Steps**: In profile → click `Reschedule` → choose new valid date & time → submit.  
- **Expected**: Appointment updated to new date/time, conflict validation enforced, admin gets email.

---

### 4. Adoption Flow

**TC-12 – Submit adoption application**  
- **Steps**: Login → open adoption page → select available pet → fill valid full name, email, phone, address, reason → submit.  
- **Expected**: Application status `pending`, visible in profile; admin dashboard shows new application; admin gets email.

**TC-13 – Admin approve adoption**  
- **Steps**: Admin dashboard → Applications → set application to `approved`.  
- **Expected**: Pet marked `not available`; user receives approval email.

**TC-14 – Admin reject adoption**  
- **Steps**: Admin dashboard → Applications → set status `rejected`.  
- **Expected**: User receives rejection email; pet stays/returns to available.

---

### 5. Contact & Reviews

**TC-15 – Submit contact form**  
- **Steps**: On homepage contact section → enter name, valid email, phone, message ≥ 10 chars → submit.  
- **Expected**: Success toast; contact stored in DB; admin overview count +1; admin gets email.

**TC-16 – Admin updates contact status (Read/Replied/Archived)**  
- **Steps**: Admin dashboard → Contacts tab → change status from dropdown.  
- **Expected**: Status updated in DB; user receives email saying their message was read / replied / archived.

**TC-17 – Submit review (logged‑in user)**  
- **Steps**: Login → open review modal → enter rating, comment, email auto‑filled → submit.  
- **Expected**: Review stored; shown on homepage reviews section (status `approved`).

---

### 6. Admin Dashboard Core

**TC-18 – Manage pets (CRUD)**  
- **Steps**: Admin → Pets tab → create new pet (no price), edit pet details, delete pet.  
- **Expected**: Pets appear on adoption page; `is_available` respected; no price required.

**TC-19 – Manage services (CRUD)**  
- **Steps**: Admin → Services tab → add service (name, price, description) → edit → delete.  
- **Expected**: Services visible on homepage/services section and in booking modals.

**TC-20 – Overview counts**  
- **Steps**: After creating users, pets, appointments, adoptions, contacts, services → open admin overview.  
- **Expected**: Cards show correct totals (Users, Pets, Appointments, Bookings, Adoptions, Contacts, Services).

---

### 7. Payment (UPI QR – Optional)

**TC-21 – Booking with UPI reference**  
- **Steps**: In booking modal → scan UPI QR → enter transaction ID → submit.  
- **Expected**: Appointment saved with `payment.method = upi_qr`, `payment.reference` set, `payment.status = pending`; admin can see reference in dashboard.

**TC-22 – Booking without payment**  
- **Steps**: Leave payment fields empty → book normally.  
- **Expected**: Appointment saved with `payment.status = unpaid`; booking still works.

---

### 8. General & Non‑Functional

**TC-23 – Rate limiting & stability**  
- **Steps**: Open profile and admin dashboard in two tabs; perform several actions (view lists, confirm/cancel, approve/reject).  
- **Expected**: No “Too many requests” for normal use; if a single API error occurs, existing data remains visible (no empty dashboard/profile).

**TC-24 – Branding & navigation**  
- **Steps**: Browse all pages (Home, Services, Adoptions, Profile, Admin).  
- **Expected**: Name/logo “FurEver Care” everywhere; navigation links and protected routes work correctly for user vs admin.

