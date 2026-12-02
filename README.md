<div align="center">

  <!-- Animated Typing Header -->
  <a href="https://campus-curb-iqo3.vercel.app">
    <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=700&size=32&duration=3000&pause=1000&color=10B981&center=true&vCenter=true&width=700&lines=CampusCurb+-+Student+Survival+OS;3D+Neural+Aesthetic+%26+Glassmorphism;Smart+Attendance+%7C+Digital+ID+%7C+PG+Finder;Full-Stack+Web+%26+Installable+Android+APK" alt="CampusCurb Animated Banner" />
  </a>

  <p align="center">
    <strong>An all-in-one, next-generation Student Survival Operating System designed with a 3D neural constellation aesthetic, real-time attendance tracking, verified student housing, roommate matchmaking, and an installable Android APK.</strong>
  </p>

  <!-- Tech & Deployment Badges -->
  <p align="center">
    <a href="https://campus-curb-iqo3.vercel.app">
      <img src="https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=10B981" alt="Live Demo" />
    </a>
    <a href="https://campuscurb-p1gr.onrender.com/api/health">
      <img src="https://img.shields.io/badge/Backend_API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=000000" alt="Backend API" />
    </a>
    <img src="https://img.shields.io/badge/Database-Neon_PostgreSQL-00E599?style=for-the-badge&logo=postgresql&logoColor=000000" alt="Neon PostgreSQL" />
    <img src="https://img.shields.io/badge/Platform-Web_%26_Android_APK-3DDC84?style=for-the-badge&logo=android&logoColor=000000" alt="Android APK" />
  </p>

  <p align="center">
    <img src="https://img.shields.io/badge/React-18.x-61DAFB?style=flat-square&logo=react&logoColor=black" />
    <img src="https://img.shields.io/badge/Three.js-R3F_3D_Engine-000000?style=flat-square&logo=threedotjs&logoColor=white" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-Glassmorphism-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" />
    <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=nodedotjs&logoColor=white" />
    <img src="https://img.shields.io/badge/Prisma-ORM-2D3748?style=flat-square&logo=prisma&logoColor=white" />
  </p>

  <br />

  <!-- Hero Showcase Screenshot -->
  <img src="./screenshots/dashboard-hero.png" alt="CampusCurb 3D Glassmorphism Dashboard" width="100%" style="border-radius: 16px; border: 1px solid #10b981;" />
  <br />
  <sub><em>Figure 1: CampusCurb Student Dashboard featuring the live Three.js Neural Constellation background, Digital ID Card, and real-time Attendance Analytics.</em></sub>

</div>

---

## 📋 Table of Contents

- [✨ Overview & Vision](#-overview--vision)
- [🚀 Key Features (In-Depth)](#-key-features-in-depth)
- [📸 Application Screenshots](#-application-screenshots)
- [🏗️ System Architecture](#️-system-architecture)
- [🛠️ Tech Stack](#️-tech-stack)
- [📱 Progressive Web App & Android APK](#-progressive-web-app--android-apk)
- [⚙️ Local Setup & Installation](#️-local-setup--installation)
- [🌐 Environment Variables](#-environment-variables)
- [🔌 Core API Endpoints](#-core-api-endpoints)
- [🔮 Future Roadmap](#-future-roadmap)

---

## ✨ Overview & Vision

University life requires juggling academic attendance thresholds, verified off-campus accommodation, compatible roommates, and daily timetables across fragmented tools. **CampusCurb** unifies the entire student lifecycle into a single, high-performance **Student Survival OS**.

Built with an immersive **3D Neural Constellation & Aurora canvas** (powered by Three.js and React Three Fiber) layered beneath a dark **translucent glassmorphism UI**, CampusCurb bridges the gap between campus administration, students, and verified local landlords—accessible both on desktop browsers and as an installable **Android APK**.

---

## 🚀 Key Features (In-Depth)

### 1. 🌌 Immersive 3D Aesthetic & Dark Glassmorphism UI
* **Interactive 3D Canvas:** Full-screen particle constellation and aurora lighting powered by `@react-three/fiber` and `@react-three/drei`.
* **Adaptive Glass UI:** Frosted-glass cards (`backdrop-blur`), emerald-cyan neon accents, and custom-styled high-contrast controls designed for zero eye strain during late-night study sessions.

### 2. 📊 Smart Attendance & 75% Threshold Engine
* **Real-Time Eligibility Calculator:** Automatically tracks attended vs. total lectures per subject and calculates the exact buffer ("classes you can safely bunk") or deficit ("classes required to hit 75%").
* **Monthly Calendar Heatmap:** Visual day-by-day attendance log with instant status toggles (`Present`, `Absent`, `Holiday`).
* **QR Code Smart Check-In:** Instant lecture check-in workflow via dynamic QR generation and scanning modals.

### 3. 🪪 Dynamic Digital Student ID & Live Avatar Sync
* **Instant Campus ID Card:** Displays verified student credentials, roll number, college affiliation, course/year, and a unique verification badge (`.ac.in` / `.edu` auto-verified).
* **Client-Side Canvas Image Compression:** Students can upload or remove custom profile photos that are automatically compressed via HTML5 Canvas (`< 150KB`) and synced across the Digital ID Card, Sidebar, Topbar, and PostgreSQL database.

### 4. 🏠 Verified PG & Flat Finder (Student + Landlord Portal)
* **Dual-Role Ecosystem:** Dedicated **Landlord Mode** allows property owners to list PGs/flats with rent, amenities, distance from campus, and room availability.
* **Smart Filtering:** Students can filter verified listings by budget, gender preference, Wi-Fi/meals, and proximity to college.

### 5. 🤝 AI-Assisted Roommate Matchmaker
* **Lifestyle Compatibility:** Connects students looking for flatmates based on sleep schedules, study habits, cleanliness, smoking/food preferences, and budget range.

### 6. 📅 Interactive Timetable & AI Study Coach
* **Weekly Schedule Manager:** Organizes daily lectures, lab slots, and room numbers with automated attendance integration.
* **CampusCurb AI Chatbot:** Context-aware assistant that answers queries about attendance recovery, campus survival tips, and timetable planning.

### 7. 🛡️ Role-Based Admin Command Center
* **Centralized Governance:** Dedicated Admin Panel to verify landlords, moderate PG listings, manage student records, and monitor platform health.

---

## 📸 Application Screenshots

> 💡 **Note:** Create a `screenshots/` folder in the root directory and drop your captured PNGs with the filenames below to render them automatically.

| Authentication & 3D Backdrop | Digital ID & Profile Customization |
| :---: | :---: |
| <img src="./screenshots/auth-page.png" alt="Auth Page" width="100%" /> | <img src="./screenshots/digital-id-profile.png" alt="Digital ID" width="100%" /> |
| *Role-based Student & Landlord Sign-Up* | *Live Avatar Upload & Digital Student ID Card* |

| Monthly Attendance & 75% Tracker | Verified PG & Roommate Finder |
| :---: | :---: |
| <img src="./screenshots/attendance-tracker.png" alt="Attendance Tracker" width="100%" /> | <img src="./screenshots/pg-roommate-finder.png" alt="PG Finder" width="100%" /> |
| *Subject-wise 75% Eligibility & Monthly Log* | *Off-campus Housing & Roommate Matchmaking* |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    subgraph Client ["Client Layer (Web & Android APK)"]
        A["React + Vite + Tailwind"]
        B["Three.js 3D Engine"]
        C["PWA Service Worker / TWA APK"]
    end

    subgraph Cloud ["Cloud Deployment"]
        D["Vercel Edge Network"]
        E["Render Node/Express API"]
    end

    subgraph Data ["Persistence Layer"]
        F["Prisma ORM"]
        G[("Neon Serverless PostgreSQL")]
    end

    A & B & C --> D
    D -- "HTTPS REST API (JWT Auth)" --> E
    E --> F
    F --> G
```

---

## 🛠️ Tech Stack

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React Icons |
| **3D Graphics & Animations** | Three.js, `@react-three/fiber`, `@react-three/drei`, CSS Keyframe Glassmorphism |
| **Backend** | Node.js, Express.js, JWT Authentication, Bcryptjs, CORS |
| **Database & ORM** | PostgreSQL (Neon Serverless), Prisma ORM |
| **Mobile Packaging** | Web App Manifest (`manifest.json`), Service Worker (`sw.js`), PWABuilder TWA Android APK |
| **DevOps & Hosting** | GitHub, Vercel (Frontend CI/CD), Render (Backend Web Service) |

---

## 📱 Progressive Web App & Android APK

CampusCurb is engineered as a full **Progressive Web App (PWA)** and packaged as a signed **Android `.apk`** using Trusted Web Activity (TWA):
* **Offline-Capable Shell:** Custom `sw.js` service worker caches core static assets for instant launch.
* **Standalone Native Experience:** Configured via `manifest.json` (`display: standalone`, emerald `#10b981` theme color, and `192x192` / `512x512` maskable PNG icons) so it runs like a native Android app with zero browser chrome.

---

## ⚙️ Local Setup & Installation

Follow these steps to run **CampusCurb** locally on your machine:

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/campuscurb.git
cd campuscurb
```

### 2. Backend Setup
```bash
cd backend
npm install

# Configure your .env file (see Environment Variables below)
npx prisma generate
npx prisma migrate dev --name init

# Start the Express server (runs on http://localhost:5000)
npm run dev
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install

# Start the Vite development server (runs on http://localhost:5173)
npm run dev
```

---

## 🌐 Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
DATABASE_URL="postgresql://user:password@ep-xyz.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="your_super_secret_jwt_key"
FRONTEND_URL="http://localhost:5173"
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL="http://localhost:5000"
```

---

## 🔌 Core API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/health` | Check backend server & database status | ❌ |
| `POST` | `/api/auth/register` | Register a new Student or Landlord | ❌ |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token | ❌ |
| `PUT` | `/api/users/profile` | Update profile details & compressed `avatarUrl` | ✅ |
| `GET` | `/api/attendance` | Fetch subject-wise & monthly attendance logs | ✅ |
| `POST` | `/api/attendance/mark` | Mark daily attendance or QR check-in | ✅ |
| `GET` | `/api/pgs` | Fetch all verified PG & flat listings | ✅ |
| `POST` | `/api/pgs` | Create a new PG listing (Landlord/Admin) | ✅ |
| `GET` | `/api/roommates` | Fetch compatible student roommate profiles | ✅ |

---

## 🔮 Future Roadmap

- [ ] **Push Notifications:** Automated morning alerts when subject attendance drops below 78%.
- [ ] **Biometric / Geofenced Attendance:** GPS campus-radius verification alongside QR code check-ins.
- [ ] **In-App Splitwise & Rent Ledger:** Expense splitting for flatmates and digital rent receipts for landlords.
- [ ] **Google Play Store Release:** Publish signed `.aab` bundle with Digital Asset Links verification.

---

<div align="center">
  <p>Built with 💚 by <strong>Rimish Chandra Srivastava</strong></p>
  <p>⭐ Star this repository if you found it helpful!</p>
</div>