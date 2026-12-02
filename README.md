# FurEverCare – Full Stack College Project

Pet care website (vet appointments, grooming services, pet adoption, reviews, admin panel).

- **Frontend:** React + Vite + Tailwind (`frontend/`) – runs on http://localhost:8080
- **Backend:** Node.js + Express + MongoDB (`backend/`) – runs on http://localhost:5000

---

## 1. Install these first

| Tool | Download |
|------|----------|
| Node.js (LTS, v18 or newer) | https://nodejs.org |
| Git | https://git-scm.com/downloads |
| VS Code (optional) | https://code.visualstudio.com |

Check they work (open a terminal / PowerShell):

```
node -v
npm -v
git --version
```

## 2. Download the project

```
git clone https://github.com/2305014-rgb/full-stack-college-project.git
cd full-stack-college-project
```

(No Git? On the GitHub page click **Code → Download ZIP**, then extract it.)

## 3. Set up the backend

```
cd backend
npm install
```

Create the settings file by copying the example:

- Windows (PowerShell): `Copy-Item .env.example .env`
- Mac/Linux: `cp .env.example .env`

Open `backend/.env` and fill in:

- **MONGODB_URI** – a MongoDB connection string. Either get it from the project owner,
  or make your own free database at https://www.mongodb.com/cloud/atlas
  (Create cluster → Database Access: add a user → Network Access: allow your IP →
  Connect → Drivers → copy the `mongodb+srv://...` string).
- **JWT_SECRET** – any long random text.
- **SMTP_USER / SMTP_PASS / ADMIN_EMAIL** – a Gmail address and a Gmail
  [App Password](https://myaccount.google.com/apppasswords) (needed for OTP / emails).

(Optional) load sample pets and services into the database:

```
npm run seed
npm run seed:services
```

Start the backend:

```
npm run dev
```

Leave this terminal open. It should say the server is running on port 5000 and MongoDB is connected.

## 4. Set up the frontend

Open a **second** terminal in the project folder:

```
cd frontend
npm install
```

Copy the example settings (optional UPI payment details):

- Windows: `Copy-Item .env.example .env`
- Mac/Linux: `cp .env.example .env`

Start the frontend:

```
npm run dev
```

Open **http://localhost:8080** in your browser. 🎉

## Common problems

- **`npm` not recognized** – install Node.js and reopen the terminal.
- **MongoDB connection error** – check `MONGODB_URI`, and in Atlas → Network Access add your IP (or `0.0.0.0/0`).
- **Port already in use** – close the other program using port 5000/8080, or change `PORT` in `backend/.env`.
- **Emails/OTP not sending** – use a Gmail *App Password*, not your normal password.

## More docs

See `DOCUMENTATION.md`, `TEST_CASES.md` and `backend/SECURITY_IMPROVEMENTS.md`.
