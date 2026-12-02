# Project Overview

- **Name:** FurEver Care (formerly Vet & Pet)  
- **Goal:** Pet care platform with appointments, adoptions, services, reviews, contact inquiries, and admin dashboard.

## Tech Stack
- **Backend:** Node.js, Express, Mongoose (MongoDB), JWT auth, Nodemailer.
- **Frontend:** React + Vite, React Router, Axios, Radix UI, Tailwind utilities, Framer Motion, Sonner toasts.
- **Database:** MongoDB (hosted/local), models defined via Mongoose.

## Dependencies
- **Backend:** `express`, `mongoose`, `dotenv`, `cors`, `jsonwebtoken`, `bcryptjs`, `nodemailer`, `express-rate-limit`, `express-validator`, `nodemon` (dev).
- **Frontend:** `react`, `react-dom`, `react-router-dom`, `axios`, `framer-motion`, `lucide-react`, `react-hook-form`, `react-helmet-async`, `sonner`, `date-fns`, Radix UI packages (select, dialog, tabs, switch, label, slot), `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate`, plus dev tools `vite`, `@vitejs/plugin-react`, `tailwindcss`, `postcss`, `autoprefixer`, `@types/react`, `@types/react-dom`.

## Backend Files (what they do)
- `server.js` — boots Express, connects MongoDB, registers routes and middleware.
- `routes/adminAuth.js` — admin login (hard-coded credentials) issuing JWT.
- `routes/auth.js` — user signup/login, password reset.
- `routes/admin.js` — admin dashboard APIs (stats, users, pets CRUD, services, appointments, adoptions, contacts).
- `routes/pets.js` — public pet listing; protected admin CRUD enforced via middleware.
- `routes/adoptions.js` — adoption application submit/list/update.
- `routes/appointments.js` — appointment booking and status updates.
- `routes/reviews.js` — submit and fetch reviews shown on homepage.
- `routes/contacts.js` — contact form submissions.
- `routes/services.js` — service catalog CRUD.
- `middleware/auth.js` — user JWT auth guard.
- `middleware/adminAuth.js` — admin JWT auth guard.
- `middleware/rateLimiter.js` — rate limits for auth/reset endpoints.
- `middleware/sanitize.js` — sanitizes incoming body fields.
- `models/User.js` — user schema (includes blocked flag).
- `models/Admin.js` (if present) — admin schema (or hard-coded creds in route).
- `models/Pet.js` — pet schema (name/breed/age/type/gender/availability/image/description; price defaulted, not required).
- `models/AdoptionApplication.js` — adoption application data and status.
- `models/Appointment.js` — appointment bookings (also used for services after merge).
- `models/Review.js` — user reviews.
- `models/Contact.js` — contact inquiries with status/notes.
- `models/Service.js` — services catalog entries.
- `utils/emailService.js` — Nodemailer setup; emails for appointments, adoptions, contacts, contact status updates, and admin notifications (new user, booking, adoption, review, cancel, reschedule, confirm).
- `seedPets.js` — optional seeding script for pets.

## Frontend Files (what they do)
- `index.html` — root HTML, sets title/metadata.
- `src/main.jsx` — app entry, renders `App`.
- `src/App.jsx` — routes (public + protected), wraps layouts.
- `src/lib/api.js` — Axios client with interceptors; exposes user/admin APIs.
- `src/contexts/AuthContext.jsx` — user auth state/token handling.
- `src/contexts/AdminContext.jsx` — admin auth state/token handling.
- `src/pages/Index.jsx` — homepage (hero, services, adoption, reviews, contact).
- `src/pages/Admin.jsx` — admin dashboard (users, pets, services, appointments, adoptions, contacts).
- `src/pages/AdminLogin.jsx` — admin login form.
- `src/pages/Profile.jsx` — user profile and bookings/adoptions view.
- `src/pages/Adoptions.jsx` — adoption listing.
- `src/pages/Appointments.jsx` — appointment booking page (if present).
- `src/components/Navbar.jsx` / `Footer.jsx` — site chrome; Footer has “Reach Out” message (no newsletter), FurEver Care copyright with dynamic year.
- `src/components/LoadingPage.jsx` — branded loading screen.
- `src/components/ReviewsSection.jsx` / `ReviewModal.jsx` — display and submit reviews.
- `src/components/AdoptionSection.jsx` / `AdoptionModal.jsx` — list and apply for adoptions (prices removed).
- `src/components/ServiceBookingModal.jsx` — books a service as an appointment; optional UPI QR (local asset fallback).
- `src/components/ContactSection.jsx` — contact form wired to backend; sends email; displays Visit Us / Call Us / Email Us (address: pilar Goa; email: teamproject1work@gmail.com).
- `src/components/ServicesSection.jsx` — shows services (uses API with fallback defaults).
- `src/components/AppointmentModal.jsx` — appointment booking UI; optional UPI QR (uses local asset `QR-code.jpeg` if env URL not set).
- `src/components/AuthProtectedRoute.jsx` — guards user routes.
- `src/components/AdminProtectedRoute.jsx` — guards admin routes.
- `src/components/admin/AdminPetForm.jsx` — admin add/edit pets (no price required).
- `src/components/admin/AdminServiceForm.jsx` — admin add/edit services.
- `src/components/admin/AdminPetCard.jsx` / `AdminServiceCard.jsx` (if present) — admin list items.
- `src/components/ui/*` — shared UI primitives (buttons, inputs, cards, etc.).

## Recent Key Changes
- Rebranded to **FurEver Care** everywhere (UI + emails).
- Reviews feature added; shows on homepage.
- Email notifications for appointment confirm/cancel and adoption approve/reject; contact form email.
- Contact form now saves to DB and appears in admin contacts tab; admin can update status/notes.
- Services management added to admin; services shown on site (with safe defaults if API empty).
- Service bookings merged into appointments; removed redundant service booking table.
- Pet CRUD uses admin endpoints; admin can add/update/delete pets without price field.
- Password reset rate limit increased (up to 10 concurrent requests allowed).
- **UPI QR in booking:** Appointment and service booking modals show UPI QR from `frontend/src/assets/QR-code.jpeg` when `VITE_UPI_QR_URL` is not set or is the placeholder URL.
- **Dashboard / profile not going empty:** General API rate limit raised to 2000/15 min. Profile and Admin only update state when API calls succeed (no overwrite with empty on 429/error). After admin confirm/cancel appointment or approve/reject adoption, a lighter refetch (only appointments+overview or adoptions+overview) is used so the rest of the dashboard stays intact.
- **Contact status emails:** When admin marks a contact inquiry as Read, Replied, or Archived, the user who submitted the form gets an email (`sendContactStatusUpdateEmail`).
- **Admin email on user actions:** Admin gets an email when: new user registers; user books an appointment; user applies for adoption; user submits a review. Contact form submission already notifies admin.
- **Admin email on cancel / reschedule / confirm:** Admin gets an email when a user cancels an appointment, when a user reschedules an appointment, and when admin confirms an appointment (copy for records).
- **Contact section:** Visit Us (123 Pet Care Street, pilar, Goa 403203), Call Us (+91 9049517441, +91 84464 48275), Email Us (teamproject1work@gmail.com).
- **Footer:** Newsletter “Stay Updated” removed; replaced with “Reach Out” message (contact + book appointment + emergency hotline). Copyright set to FurEver Care with current year.

## How to answer common questions (plain English)
- **Backend language/framework?** Node.js with Express; MongoDB via Mongoose.
- **Frontend stack?** React (Vite), React Router, Axios, Radix UI components, Tailwind utility helpers, Framer Motion animations.
- **Database?** MongoDB; collections: users, pets, appointments, adoption applications, reviews, contacts, services.
- **Auth?** JWT for users and admins (admins have separate login).
- **Emails?** Nodemailer in `utils/emailService.js`: to users (appointment confirm/cancel, adoption approve/reject, contact status update); to admin (new user, new appointment, new adoption, new review, contact form, user cancel/reschedule, admin confirm copy).
- **Rate limiting?** `middleware/rateLimiter.js`: auth and password-reset limits; general API limit 2000 req/15 min so dashboard and profile do not go empty under normal use.
- **Where are APIs defined?** Express route files under `backend/routes/`; frontend calls via `src/lib/api.js`.

This document is meant as a quick study sheet: each file line explains its role so you can answer “what does this file do?” questions in class. Simplify as needed when presenting. 

