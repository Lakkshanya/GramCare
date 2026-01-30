const { Visit, Patient, EmergencyLog, DoctorNote, SyncLog } = require('../models');

exports.saveVisit = async (req, res) => {
    try {
        const {
            patient_id,
            visit_type,
            fever,
            bp,
            pulse,
            symptoms,
            notes
        } = req.body;

        const mediator_id = req.user.id;

        const visit = await Visit.create({
            patient_id,
            mediator_id,
            visit_type,
            fever,
            bp,
            pulse,
            symptoms,
            notes,
            is_synced: true // Direct save is always synced
        });

        if (visit_type === 'EMERGENCY') {
            await EmergencyLog.create({
                visit_id: visit.id,
                sms_sent: true, // Assuming SMS sent by frontend via GSM
                sms_time: new Date(),
                status: 'PENDING'
            });
        }

        res.status(201).json({ message: 'Visit recorded successfully', visit });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.syncVisits = async (req, res) => {
    try {
        const { visits } = req.body;
        const mediator_id = req.user.id;

        let syncedCount = 0;
        let failedCount = 0;

        for (const vData of visits) {
            try {
                // Deduplicate check
                const exists = await Visit.findByPk(vData.id);
                if (!exists) {
                    await Visit.create({ ...vData, mediator_id, is_synced: true });

                    if (vData.visit_type === 'EMERGENCY') {
                        await EmergencyLog.create({
                            visit_id: vData.id,
                            sms_sent: true, // Assuming already sent via GSM
                            sms_time: new Date(),
                            status: 'PENDING'
                        });
                    }
                }
                syncedCount++;
            } catch (err) {
                console.error('Error syncing individual visit:', err);
                failedCount++;
            }
        }

        // Record Sync Log
        await SyncLog.create({
            mediator_id,
            records_synced: syncedCount,
            failed_records: failedCount
        });

        res.status(200).json({ message: 'Sync successful', syncedCount, failedCount });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Sync Failed' });
    }
};

exports.getDoctorPendingVisits = async (req, res) => {
    try {
        // Doctors see:
        // 1. All EMERGENCY visits that are not RESOLVED
        // 2. All NORMAL visits that are Pending review
        const visits = await Visit.findAll({
            where: {
                status: 'Pending'
            },
            include: [
                { model: Patient },
                { model: EmergencyLog }
            ],
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(visits);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.submitPrescription = async (req, res) => {
    try {
        const { visitId } = req.params;
        const { prescription, advice } = req.body;
        const doctor_id = req.user.id;

        const visit = await Visit.findByPk(visitId);
        if (!visit) return res.status(404).json({ message: 'Visit not found' });

        await DoctorNote.create({
            visit_id: visitId,
            doctor_id,
            prescription,
            advice
        });

        visit.status = 'Reviewed';
        await visit.save();

        const alert = await EmergencyLog.findOne({ where: { visit_id: visitId } });
        if (alert) {
            alert.status = 'RESOLVED';
            alert.doctor_id = doctor_id;
            await alert.save();
        }

        res.status(200).json({ message: 'Prescription/Advice submitted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
