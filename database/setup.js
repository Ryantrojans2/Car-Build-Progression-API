
const sequelize = require('./config');
const { Car, Build, Modification } = require('./models');

async function setupDatabase() {
    try {
        await sequelize.authenticate();
        console.log('Database connection successful.');

       await sequelize.sync({ alter: true });

        console.log('Database tables created successfully.');
    } catch (error) {
        console.error('Database setup failed:', error);
        throw error;
    }
}

module.exports = {
    sequelize,
    Car,
    Build,
    Modification,
    setupDatabase
};
