const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const DoctorNote = sequelize.define('DoctorNote', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    visit_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    doctor_id: {
        type: DataTypes.UUID,
        allowNull: false
    },
    prescription: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    advice: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    timestamps: true,
    tableName: 'doctor_notes',
    createdAt: 'created_at',
    updatedAt: false
});

module.exports = DoctorNote;
