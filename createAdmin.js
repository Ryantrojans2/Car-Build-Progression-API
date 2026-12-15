
require('dotenv').config();

const bcrypt = require('bcryptjs');
const { User } = require('./database/models');
const { setupDatabase, sequelize } = require('./database/setup');
const readline = require('readline');

async function resetAdmin() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    try {
        await setupDatabase();

        const password = await new Promise(resolve => {
            rl.question('Enter a new admin password: ', resolve);
        });

        if (password.length < 8) {
            throw new Error('Password must be at least 8 characters.');
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const [user, created] = await User.findOrCreate({
            where: { email: 'admin@example.com' },
            defaults: {
                username: 'admin',
                email: 'admin@example.com',
                password: hashedPassword,
                role: 'admin'
            }
        });

        if (!created) {
            user.password = hashedPassword;
            user.role = 'admin';
            await user.save();
        }

        console.log('Admin password updated successfully.');
    } catch (error) {
        console.error(error.message);
    } finally {
        rl.close();
        await sequelize.close();
    }
}

resetAdmin();
