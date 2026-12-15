
const { DataTypes } = require('sequelize');
const sequelize = require('../config');

const TokenBlacklist = sequelize.define('TokenBlacklist', {
    token: {
        type: DataTypes.TEXT,
        allowNull: false,
        unique: true
    },
    expiresAt: {
        type: DataTypes.DATE,
        allowNull: false
    }
});

module.exports = TokenBlacklist;
