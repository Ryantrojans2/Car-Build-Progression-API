const { sequelize, Car, Build, Modification, setupDatabase } = require('./setup');

async function seedDatabase() {
    try {
        await setupDatabase();

        await sequelize.sync({ force: true });

        const charger = await Car.create({
            year: 2020,
            make: 'Dodge',
            model: 'Charger R/T',
            engine: '5.7L HEMI V8',
            description: 'A V8 performance sedan.'
        });

        const mustang = await Car.create({
            year: 2022,
            make: 'Ford',
            model: 'Mustang GT',
            engine: '5.0L Coyote V8',
            description: 'A naturally aspirated V8 sports car.'
        });

        const chargerBuild = await Build.create({
            carId: charger.id,
            name: 'Street Performance Build',
            description: 'Performance upgrades for street driving.',
            horsepower: 400,
            totalCost: 2500,
            stage: 'Beginner'
        });

        const mustangBuild = await Build.create({
            carId: mustang.id,
            name: 'Track Build',
            description: 'A build focused on track performance.',
            horsepower: 450,
            totalCost: 4000,
            stage: 'Intermediate'
        });

        await Modification.bulkCreate([
            {
                buildId: chargerBuild.id,
                name: 'Cold Air Intake',
                category: 'Intake',
                brand: 'K&N',
                cost: 350,
                horsepowerGain: 10
            },
            {
                buildId: chargerBuild.id,
                name: 'Performance Exhaust',
                category: 'Exhaust',
                brand: 'Borla',
                cost: 1200,
                horsepowerGain: 15
            },
            {
                buildId: mustangBuild.id,
                name: 'Performance Tune',
                category: 'Tuning',
                brand: 'Ford Performance',
                cost: 800,
                horsepowerGain: 25
            }
        ]);

        console.log('Sample database data created successfully!');
    } catch (error) {
        console.error('Database seeding failed:', error);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

seedDatabase();