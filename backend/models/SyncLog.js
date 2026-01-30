const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const SyncLog = sequelize.define('SyncLog', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    mediator_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    records_synced: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    failed_records: {
        type: DataTypes.INTEGER,
        defaultValue: 0
    },
    sync_time: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW
    }
}, {
    timestamps: false,
    tableName: 'sync_logs'
});

module.exports = SyncLog;
