const { EmergencyLog, Visit, Patient } = require('../models');

exports.getEmergencyLogs = async (req, res) => {
    try {
        const logs = await EmergencyLog.findAll({
            include: [{
                model: Visit,
                include: [Patient]
            }],
            order: [['createdAt', 'DESC']]
        });
        res.status(200).json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateSMSStatus = async (req, res) => {
    try {
        const { logId } = req.params;
        const { sms_status, error_message } = req.body;

        const log = await EmergencyLog.findByPk(logId);
        if (!log) return res.status(404).json({ message: 'Log not found' });

        log.sms_status = sms_status;
        if (error_message) log.error_message = error_message;
        if (sms_status === 'Failed') log.retry_count += 1;

        await log.save();
        res.status(200).json({ message: 'Status updated', log });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
