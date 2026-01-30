const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Visit = sequelize.define('Visit', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    patient_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    mediator_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    visit_type: {
        type: DataTypes.ENUM('NORMAL', 'EMERGENCY'),
        defaultValue: 'NORMAL'
    },
    fever: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    bp: {
        type: DataTypes.STRING, // e.g., "120/80"
        allowNull: true
    },
    pulse: {
        type: DataTypes.INTEGER,
        allowNull: true
    },
    symptoms: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    is_synced: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    status: {
        type: DataTypes.ENUM('Pending', 'Reviewed'),
        defaultValue: 'Pending'
    }
}, {
    timestamps: true,
    tableName: 'visits'
});

module.exports = Visit;
