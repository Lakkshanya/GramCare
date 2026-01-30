import db from './database';
import api from './api';
import { store } from '../redux/store';

export const syncData = async () => {
    const mediatorId = store.getState().auth.user?.id;

    const syncPatients = () => new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql('SELECT * FROM patients WHERE synced = 0', [], async (_, { rows }) => {
                const patients = [];
                for (let i = 0; i < rows.length; i++) patients.push(rows.item(i));

                if (patients.length === 0) return resolve(0);

                try {
                    for (const p of patients) {
                        await api.post('/patients', { ...p, mediator_id: mediatorId });
                        db.transaction(t => t.executeSql('UPDATE patients SET synced = 1 WHERE id = ?', [p.id]));
                    }
                    resolve(patients.length);
                } catch (err) {
                    reject(err);
                }
            });
        });
    });

    const syncVisits = () => new Promise((resolve, reject) => {
        db.transaction(tx => {
            tx.executeSql('SELECT * FROM visits WHERE is_synced = 0', [], async (_, { rows }) => {
                const visits = [];
                for (let i = 0; i < rows.length; i++) visits.push(rows.item(i));

                if (visits.length === 0) return resolve(0);

                try {
                    const res = await api.post('/visits/sync', { visits: visits.map(v => ({ ...v, mediator_id: mediatorId })) });
                    db.transaction(t => {
                        t.executeSql('UPDATE visits SET is_synced = 1 WHERE is_synced = 0');
                        // Log locally
                        t.executeSql('INSERT INTO sync_logs (mediator_id, records_synced, failed_records, sync_time) VALUES (?, ?, ?, ?)',
                            [mediatorId, res.data.syncedCount, res.data.failedCount, new Date().toISOString()]);
                    });
                    resolve(res.data.syncedCount);
                } catch (err) {
                    reject(err);
                }
            });
        });
    });

    try {
        const pCount = await syncPatients();
        const vCount = await syncVisits();
        console.log(`[Sync] Completed. Patients: ${pCount}, Visits: ${vCount}`);
        return { pCount, vCount };
    } catch (error) {
        console.error('[Sync] Error:', error);
        throw error;
    }
};
