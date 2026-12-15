
const Car = require('./Car');
const Build = require('./Build');
const Modification = require('./Modification');
const User = require('./User');
const TokenBlacklist = require('./TokenBlacklist');

// A user can own multiple cars
User.hasMany(Car, {
    foreignKey: {
        name: 'userId',
        allowNull: true
    },
    onDelete: 'CASCADE'
});

Car.belongsTo(User, {
    foreignKey: 'userId'
});

// A car can have multiple builds
Car.hasMany(Build, {
    foreignKey: { name: 'carId', allowNull: false },
    onDelete: 'CASCADE'
});

Build.belongsTo(Car, { foreignKey: 'carId' });

// A build can have multiple modifications
Build.hasMany(Modification, {
    foreignKey: { name: 'buildId', allowNull: false },
    onDelete: 'CASCADE'
});

Modification.belongsTo(Build, { foreignKey: 'buildId' });

module.exports = { User, Car, Build, Modification, TokenBlacklist };
