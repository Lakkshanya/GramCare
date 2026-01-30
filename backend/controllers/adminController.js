const { User, Visit, Patient, EmergencyLog, SyncLog } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({ order: [['createdAt', 'DESC']] });
        res.status(200).json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.approveUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { status } = req.body; // active, inactive

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.status = status;
        await user.save();

        res.status(200).json({ message: 'User status updated', user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getAnalytics = async (req, res) => {
    try {
        const totalPatients = await Patient.count();
        const totalVisits = await Visit.count();
        const emergencyVisits = await Visit.count({ where: { visit_type: 'EMERGENCY' } });
        const totalMediators = await User.count({ where: { role: 'Mediator' } });
        const totalDoctors = await User.count({ where: { role: 'Doctor' } });

        // Simple region-wise/village-wise stats
        const villageStats = await Patient.findAll({
            attributes: ['village', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
            group: ['village']
        });

        res.status(200).json({
            totals: {
                patients: totalPatients,
                visits: totalVisits,
                emergencies: emergencyVisits,
                mediators: totalMediators,
                doctors: totalDoctors
            },
            villageStats
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getEmergencyLogs = async (req, res) => {
    try {
        const logs = await EmergencyLog.findAll({
            include: [{
                model: Visit,
                include: [Patient]
            }],
            order: [['sms_time', 'DESC']]
        });
        res.status(200).json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.getSyncLogs = async (req, res) => {
    try {
        const logs = await SyncLog.findAll({
            order: [['sync_time', 'DESC']]
        });
        res.status(200).json(logs);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { name, phone, password, role } = req.body;
        const password_hash = await bcrypt.hash(password, 10);
        const user = await User.create({ name, phone, password: password_hash, role, status: 'active' });
        res.status(201).json({ message: 'User created', user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
