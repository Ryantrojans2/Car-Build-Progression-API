
const { DataTypes } = require('sequelize');
const sequelize = require('../config');

const Build = sequelize.define('Build', {
    name: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true
    },
    horsepower: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    totalCost: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0,
        validate: {
            min: 0
        }
    },
    stage: {
        type: DataTypes.ENUM(
            'Stock',
            'Beginner',
            'Intermediate',
            'Advanced',
            'Complete'
        ),
        allowNull: false,
        defaultValue: 'Stock'
    }
});

module.exports = Build;
