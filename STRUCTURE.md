# MediCare Link - Project Structure 📂

## Root Directory: `c:/cprogram/GramCare/`

### 1. Backend (`/backend/`)
Core API and Database Management.

- **`server.js`**: Express server entry point.
- **`package.json`**: Backend dependencies.
- **`/config/`**:
  - `database.js`: Sequelize/Postgres config.
  - `redis.js`: Cache/Queue config.
- **`/models/`**: Sequelize Schemas (`User`, `Patient`, `Visit`, `EmergencyLog`).
- **`/controllers/`**: API Logic (`authController`, `patientController`, `visitController`).
- **`/routes/`**: Route endpoints (`authRoutes`, `patientRoutes`, `visitRoutes`).
- **`/middleware/`**: JWT & Role-Based Access logic.

---

### 2. Frontend (`/frontend/`)
Mobile App (React Native CLI).

- **`App.tsx`**: Provider & Navigation Root.
- **`index.js`**: App entry.
- **`/src/`**:
  - **`/screens/`**:
    - `SplashScreen.tsx`: Session restoration.
    - `SignupScreen.tsx`: Phone OTP entry.
    - `RoleSelectionScreen.tsx`: Role assignment.
    - `MediatorDashboard.tsx`: Health worker hub.
    - `PatientRegistration.tsx`: **[OFFLINE]** Registration.
    - `PatientList.tsx`: Local patient database viewer.
    - `HealthDataEntry.tsx`: Vitals & Symptoms logger.
    - `EmergencyMode.tsx`: **[GSM]** SMS Alert triggering.
    - `SyncScreen.tsx`: Data bridge to cloud.
    - `DoctorDashboard.tsx`: Active alerts list.
    - `PrescriptionForm.tsx`: Doctor's advice portal.
    - `PatientHistory.tsx`: **[NEW]** Longitudinal medical history.
    - `SettingsScreen.tsx`: **[NEW]** Language and Logout center.
    - `AdminDashboard.tsx`: Global system monitoring.
  - **`/redux/`**: Store & Slices (`auth`, `patient`).
  - **`/services/`**:
    - `api.ts`: Central Axios client.
    - `database.ts`: SQLite core (Offline Persistence).
    - `syncService.ts`: Background sync engine.
    - `smsService.ts`: Native GSM bridge controller.
  - **`/i18n/`**: Localization config (English/Hindi).
  - **`/navigation/`**: `AppNavigator.tsx` (Stack Navigation).

---

### 3. Native Layer (`/frontend/android/`)
Specialized Hardware Access.

- **`/app/src/main/java/com/gramcarefrontend/`**:
  - `DirectSmsModule.java`: Native Java bridge for sending SMS via GSM.
  - `DirectSmsPackage.java`: Registration for the SMS module.
  - `MainApplication.kt`: Native app initialization.

---

### 4. Technical Docs
- **`DOC.md`**: Master Installation Guide.
- **`STRUCTURE.md`**: This Component Breakdown.
- **`walkthrough.md`**: Feature & Flow showcase.
