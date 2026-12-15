
const { DataTypes } = require('sequelize');
const sequelize = require('../config');

const Modification = sequelize.define('Modification', {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    category: {
        type: DataTypes.ENUM(
            'Engine',
            'Exhaust',
            'Intake',
            'Suspension',
            'Wheels',
            'Tuning',
            'Other'
        ),
        allowNull: false
    },
    brand: {
        type: DataTypes.STRING,
        allowNull: true
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    cost: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    horsepowerGain: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    installDate: {
        type: DataTypes.DATEONLY,
        allowNull: true
    }
});

module.exports = Modification;
