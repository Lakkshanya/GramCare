# GramCare Project Setup Guide

This document provides a comprehensive, step-by-step guide to reconstructing the **GramCare** application (Frontend + Backend) from scratch. It includes specific version pinning and configuration overrides required to ensure a stable build environment on Windows/Android.

## 1. Prerequisites

Ensure your development environment meets these specific requirements:

*   **OS**: Windows 10/11
*   **Node.js**: v18.x or v20.x
*   **Java Development Kit (JDK)**: JDK 19 (Recommended) or JDK 17.
    *   *Note: Our `gradle.properties` explicitly points to `C:\\Program Files\\Java\\jdk-19`.*
*   **Android Studio**: Hedgehog or newer.
    *   **Android SDK**: Android 13 (Tiramisu, API 33).
    *   **NDK**: Version `23.1.7779620`.
    *   **Command Line Tools**: Latest.
*   **PostgreSQL**: v14+ (Running on port 5432).
*   **Redis**: v6+ (Running on default port 6379).

---

## 2. Backend Setup (Node.js)

The backend handles authentication, patient data, and SMS logging.

### 2.1 Initialization
```bash
mkdir backend
cd backend
npm init -y
npm install express sequelize pg pg-hstore redis cors dotenv body-parser jsonwebtoken bcryptjs uuid socket.io
npm install --save-dev nodemon
```

### 2.2 Configuration
Create a `.env` file in the `backend` directory:
```env
PORT=5000
DB_NAME=gramcare_db
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_DIALECT=postgres
JWT_SECRET=your_secret_key_here
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

### 2.3 Database Setup
Ensure PostgreSQL is running and create the database:
```sql
CREATE DATABASE gramcare_db;
```

### 2.4 Running the Server
```bash
node server.js
```
*(Ensure `server.js` listens on `0.0.0.0` or allows all origins in CORS).*

---

## 3. Frontend Setup (React Native)

This project uses React Native CLI.

### 3.1 Initialization
Initialize the project with **React Native 0.72.3** (Critical for stability).
```bash
npx react-native@0.72.3 init GramCare --version 0.72.3
rename GramCare frontend
cd frontend
```

### 3.2 Dependency Installation & Version Pinning
**CRITICAL**: `react-native-screens` must be pinned to `3.22.0` to avoid compatibility issues with RN 0.72.3.

Update `package.json` dependencies:
```json
"dependencies": {
  "react": "18.2.0",
  "react-native": "0.72.3",
  "@react-navigation/native": "^6.1.7",
  "@react-navigation/native-stack": "^6.9.13",
  "axios": "^1.4.0",
  "@reduxjs/toolkit": "^1.9.5",
  "react-redux": "^8.1.2",
  "react-native-safe-area-context": "^4.7.1",
  "react-native-screens": "3.22.0", 
  "react-native-vector-icons": "^10.0.0",
  "react-native-encrypted-storage": "^4.0.3",
  "react-native-sqlite-storage": "^6.0.1",
  "formik": "^2.4.3",
  "yup": "^1.2.0",
  "uuid": "^9.0.0",
  "react-native-get-random-values": "^1.9.0"
}
```

Run install:
```bash
npm install --legacy-peer-deps
```

### 3.3 Android Build Configuration (Crucial Fixes)

#### A. Root `android/build.gradle`
We use AGP **7.4.2** and Kotlin **1.8.10**.

1.  **Dependencies Block**:
    ```gradle
    classpath("com.android.tools.build:gradle:7.4.2")
    classpath("org.jetbrains.kotlin:kotlin-gradle-plugin:1.8.10")
    ```

2.  **Global BuildConfig Enablement (Fix for library errors)**:
    Add to the bottom of the file:
    ```gradle
    subprojects {
        afterEvaluate { project ->
            if (project.hasProperty('android')) {
                project.android {
                    if (it.hasProperty('buildFeatures')) {
                        it.buildFeatures.buildConfig = true
                    }
                }
            }
        }
    }
    ```

#### B. App Module `android/app/build.gradle`
1.  **Namespace**:
    ```gradle
    android {
        namespace "com.gramcarefrontend"
        // ...
    }
    ```
2.  **Build Features**:
    ```gradle
    apply plugin: "com.android.application" 
    apply plugin: "com.facebook.react"
    apply plugin: "kotlin-android" // CRITICAL FOR KOTLIN SUPPORT
    
    buildFeatures {
        buildConfig = true
    }
    ```
3.  **Manifest Placeholders (Fix for Manifest Merger)**:
    ```gradle
    defaultConfig {
        // ...
        manifestPlaceholders = [usesCleartextTraffic:"true"]
    }
    ```

#### C. `android/gradle.properties`
Set the JVM memory and JDK path explicitly to avoid version conflicts.
```properties
org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m
android.useAndroidX=true
newArchEnabled=false
org.gradle.java.home=C:\\Program Files\\Java\\jdk-19
```

#### D. `AndroidManifest.xml`
Location: `android/app/src/main/AndroidManifest.xml`
Ensure the `package` attribute acts as the source of truth for the class loader.
```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.gramcarefrontend">

    <application
      android:name=".MainApplication"
      android:usesCleartextTraffic="true"
      ... >
```

---

## 4. Frontend Code Integration

### 4.1 API Configuration
By default, the app is configured to use `localhost:5000`. To connect your physical device, you **MUST** bridge the connection via USB:

1.  Connect your phone via USB.
2.  Enable **USB Debugging** in Developer Options.
3.  Run the following command on your PC:
    ```bash
    adb reverse tcp:5000 tcp:5000
    ```

> [!TIP]
> This is more reliable than using your Wi-Fi IP address, as university or office networks often block direct device-to-PC connections.

---

## 5. Offline Data Management & Retention
The application uses an **Offline-First** architecture with SQLite. 

### 5.1 Data Safety
- **No Periodic Wiping**: The local database initialization (in `database.ts`) has been hardened to ensure that `DROP TABLE` is **never** executed during app restarts. 
- **Persistence**: Patients registered offline will persist indefinitely on the device until successfully synchronized with the backend.

### 5.2 Vital Normalization
Visits are stored with standardized field names (`fever`, `bp`, `pulse`) to ensure seamless synchronization with the PostgreSQL backend.

### 4.2 Native SMS Module
To enable SMS functionality:
1.  Create `DirectSmsModule.java` and `DirectSmsPackage.java` in `android/app/src/main/java/com/gramcarefrontend/`.
2.  Register the package in `MainApplication.kt`:
    ```kotlin
    override fun getPackages(): List<ReactPackage> {
      val packages = PackageList(this).packages.toMutableList()
      packages.add(DirectSmsPackage()) // Add this line
      return packages
    }
    ```

---

## 5. Running the Application

1.  **Start Backend**:
    ```bash
    cd backend
    node server.js
    ```
2.  **Start Metro Bundler**:
    ```bash
    cd frontend
    npm start
    ```
3.  **Run Android App**:
    Ensure your device/emulator is connected (`adb devices`).
    ```bash
    npm run android
    ```

---

## 6. Technology Stack (Comprehensive)

This section details every technology used to build GramCare, including specific libraries for OTP and SMS handling.

### **Frontend (Mobile App)**
*   **Framework**: React Native CLI (`v0.72.3`)
*   **Language**: TypeScript (`v4.8.4`)
*   **State Management**: Redux Toolkit (`@reduxjs/toolkit`) + React Redux
*   **UI/Navigation**:
    *   `react-navigation` (Native Stack) for screen routing.
    *   `react-native-screens` (Pinned to `v3.22.0` for stability).
    *   `react-native-vector-icons` (Material Design icons).
    *   `react-native-safe-area-context` (Notch/Edge handling).
*   **Networking**: Axios (HTTP Client for REST API calls).
*   **Offline Storage**:
    *   `react-native-sqlite-storage`: Local SQL database for patients/visits (Offline-First).
    *   `react-native-encrypted-storage`: Secure storage for JWT Tokens & User Session (Auto-login).

### **Backend (API Server)**
*   **Runtime**: Node.js
*   **Framework**: Express.js (REST API Structure)
*   **Database ORM**: Sequelize (`v6+`) for PostgreSQL.
*   **Cache/Queue**: Redis (using `redis` client) for storing temporary OTPs and managing SMS queues.
*   **Security**:
    *   `jsonwebtoken` (JWT): Stateless authentication.
    *   `cors`: Cross-Origin Resource Sharing.
    *   `dotenv`: Environment variable management.

### **Database & Infrastructure**
*   **Primary Database**: PostgreSQL 14 (Relational data: Users, Patients, Visits).
*   **In-Memory Store**: Redis (OTP expiry, Pub/Sub for alerts).
*   **OS/Build**:
    *   Windows 10/11 Architecture.
    *   Android SDK 33 (Tiramisu).
    *   Gradle 7.4.2 + JDK 19.

### **Specialized Modules**

#### **1. OTP Authentication System**
*   **Flow**: User requests OTP -> Backend generates Code -> Stores in Redis (5 min expiry) -> User verifies.
*   **Tech**:
    *   **Frontend**: `authSlice.ts` uses Redux Async Thunks to hit `/auth/signup` and `/auth/verify-otp`. Uses `EncryptedStorage` to persist the session after verification.
    *   **Backend**: `authController.js` generates fixed OTP '123456' (Demo Mode) or random 6-digit code. Stores key `OTP:<phone>` in Redis with TTL.

#### **2. Native SMS (Emergency Alerts)**
*   **Mechanism**: Direct Bridge to Android's `SmsManager`.
*   **Native Code (Java)**:
    *   `DirectSmsModule.java`: Exposes `sendDirectSms()` method to JavaScript using `@ReactMethod`.
    *   `DirectSmsPackage.java`: Registers the module in React Native.
*   **Permissions**: `android.permission.SEND_SMS` requested via `PermissionsAndroid` API in React Native.
*   **Usage**: Triggered when Mediator saves a visit with "Emergency Flag".

---

## Troubleshooting Known Issues

*   **`Task :react-native-screens:compileDebugKotlin FAILED`**:
    *   *Cause*: `react-native-screens` version mismatch.
    *   *Fix*: Downgrade to `3.22.0` in `package.json` and run `npm install`.
*   **`ClassNotFoundException: MainApplication`**:
    *   *Cause*: Missing package name in Manifest.
    *   *Fix*: Add `package="com.gramcarefrontend"` to `AndroidManifest.xml`.
*   **`usesCleartextTraffic` Error**:
    *   *Cause*: Manifest placeholder substitution failure.
    *   *Fix*: Hardcode `android:usesCleartextTraffic="true"` in Manifest.
*   **`Cannot find module '@react-native/babel-preset'`**:
    *   *Cause*: Mismatch between `babel.config.js` and installed `package.json`.
    *   *Fix*: Edit `babel.config.js` to use `module:metro-react-native-babel-preset`.
*   **`Cannot find module 'crypto'` (Axios Error)**:
    *   *Cause*: Recent Axios versions (1.x) try to load Node.js internal modules incorrectly in React Native.
*   **`Error: listen EADDRINUSE: address already in use :::8081`**:
    *   *Cause*: Another process (likely an old Metro server) is already using port 8081.
    *   *Fix*: Kill the process using: `netstat -ano | findstr :8081`, then `taskkill /F /PID <PID_Found>`.
