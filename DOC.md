# MediCare Link - Master Documentation 🏥

**MediCare Link** is a production-ready mobile platform designed for rural health mediation. It features an **Offline-First** architecture, enabling health workers (Mediators) to register patients and record vitals in remote areas without internet, with automated **Emergency Alerts** via SMS.

---

## 🚀 Tech Stack Overview

### **Frontend (Mobile)**
- **Core**: React Native CLI (Vanilla Android/iOS)
- **Language**: TypeScript
- **State Management**: Redux Toolkit (Session & Local Cache)
- **Database**: SQLite (Offline-First persistent storage)
- **Security**: AES Encryption + JWT Authentication
- **Communication**: Native Android GSM Integration (Direct SMS)
- **i18n**: Internationalization (English & Hindi support)

### **Backend (Server)**
- **Runtime**: Node.js & Express.js
- **Primary Database**: PostgreSQL (v15+)
- **Caching & Queues**: Redis (OTP storage & Alert queuing)
- **ORM**: Sequelize (Postgres connection/management)
- **Env**: Dotenv for secure configuration

---

## 🛠️ Infrastructure Setup

### **1. Prerequisites**
- **Node.js**: v20 or higher
- **PostgreSQL**: Running on port `5433` (See `.env`)
- **Redis**: Running on default port `6379`
- **Android Studio**: Installed with SDK 33+

### **2. Backend Configuration**
The backend is located in `/backend`.
1.  **Environment**: Ensure `backend/.env` contains:
    ```env
    DB_NAME=gramcare_db
    DB_USER=postgres
    DB_PASS=Lakk$hanya1995
    DB_HOST=localhost
    DB_PORT=5433
    JWT_SECRET=your_super_secret_key
    PORT=5000
    REDIS_URL=redis://localhost:6379
    ```
2.  **Start Server**:
    ```bash
    cd backend
    npm start
    ```

### **3. Frontend Configuration**
The mobile app is located in `/frontend`.
1.  **Installation**: (Already completed)
    ```bash
    cd frontend
    npm install --legacy-peer-deps
    ```
2.  **Native Build**:
    ```bash
    npm run android
    ```

---

## 🔄 Core App Flow

### **A. Mediator Flow (Health Worker)**
1.  **Startup**: Splash screen restores session from secure storage.
2.  **Registration**: Register a new patient (Stored in local SQLite immediately).
3.  **Vitals**: Record Temp, BP, Pulse, SpO2.
4.  **Emergency**: If vitals are critical, the "Trigger Emergency" sends an automated SMS to pre-defined contacts using the device's GSM chip.
5.  **Sync**: When internet is available, use the **Sync Dashboard** to push local records to the cloud.

### **B. Doctor Flow**
1.  **Alerts**: Real-time list of pending cases/emergencies.
2.  **History**: View the patient's full medical history (Timeline of past visits).
3.  **Prescription**: Issue medications and clinical notes directly from the app.

### **C. Admin Flow**
1.  **Approvals**: Manage and approve new user roles.
2.  **Analytics**: Geographic health tracking (Regional emergency trends).

---

## 🛡️ Security & Reliability
- **Offline Persistence**: SQLite ensures data is never lost even if the app closes or the battery dies.
- **RBAC**: Role-Based Access Control ensures Mediators cannot access Admin functions.
- **Data Integrity**: Sync handles conflicts using "Server-Priority" logic.

---

## 📝 Troubleshooting
- **EADDRINUSE (Port 5000)**: A previous server instance is stuck. Run `Stop-Process` (Windows) or `kill` (Mac) to clear the port.
- **MainApplication.kt Error**: Ensure you have linked the `DirectSmsPackage` in the Android native code as described in the source.
- **DB Connection**: Confirm PostgreSQL is listening on port `5433` if using the default config.
