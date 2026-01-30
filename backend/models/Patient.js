const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Patient = sequelize.define('Patient', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    age: {
        type: DataTypes.INTEGER,
        allowNull: false
    },
    gender: {
        type: DataTypes.ENUM('Male', 'Female', 'Other'),
        allowNull: false
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    village: {
        type: DataTypes.STRING,
        allowNull: true
    },
    emergencyContact: {
        type: DataTypes.STRING,
        allowNull: false
    },
    aadhaar: {
        type: DataTypes.STRING,
        unique: true,
        allowNull: true
    },
    mediator_id: {
        type: DataTypes.UUID,
        allowNull: false
    }
}, {
    timestamps: true,
    tableName: 'patients'
});

module.exports = Patient;
