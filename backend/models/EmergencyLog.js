const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const EmergencyLog = sequelize.define('EmergencyLog', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    visit_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    sms_sent: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    sms_time: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    },
    doctor_id: {
        type: DataTypes.UUID,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'ACKNOWLEDGED', 'RESOLVED'),
        defaultValue: 'PENDING'
    }
}, {
    timestamps: false,
    tableName: 'emergency_alerts'
});

module.exports = EmergencyLog;
