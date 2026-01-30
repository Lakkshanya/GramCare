import SQLite from 'react-native-sqlite-storage';

const db = SQLite.openDatabase(
    { name: 'gramcare.db', location: 'default' },
    () => console.log('SQLite Connected'),
    (error) => console.log('SQLite Error: ', error)
);

export const initDB = () => {
    db.transaction((tx) => {
        // Patients table
        tx.executeSql(
            'CREATE TABLE IF NOT EXISTS patients (id TEXT PRIMARY KEY, name TEXT, age INTEGER, gender TEXT, address TEXT, village TEXT, emergencyContact TEXT, aadhaar TEXT, mediator_id TEXT, synced INTEGER DEFAULT 0, createdAt TEXT)',
            []
        );
        // Visits table
        tx.executeSql(
            'CREATE TABLE IF NOT EXISTS visits (id TEXT PRIMARY KEY, patient_id TEXT, mediator_id TEXT, visit_type TEXT, fever REAL, bp TEXT, pulse INTEGER, symptoms TEXT, notes TEXT, is_synced INTEGER DEFAULT 0, createdAt TEXT)',
            []
        );

        // Sync logs for offline tracking (optional on mobile, but added for alignment)
        tx.executeSql(
            'CREATE TABLE IF NOT EXISTS sync_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, mediator_id TEXT, records_synced INTEGER, failed_records INTEGER, sync_time TEXT)',
            []
        );
    });
};

export default db;
