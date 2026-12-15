
const { DataTypes } = require('sequelize');
const sequelize = require('../config');

const Car = sequelize.define('Car', {
    year: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1886,
            max: 2100
        }
    },
    make: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    model: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    engine: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    }
});

module.exports = Car;
