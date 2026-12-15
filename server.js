
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const { setupDatabase } = require('./database/setup');

const requestLogger = require('./middleware/logger');
const errorHandler = require('./middleware/errorHandler');

const carRoutes = require('./routes/cars');
const buildRoutes = require('./routes/builds');
const modificationRoutes = require('./routes/modifications');
const authRoutes = require('./routes/auth');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// Welcome route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Car Building Progression API is running!'
    });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Car, build, and modification routes
app.use('/api/cars', carRoutes);
app.use('/api/builds', buildRoutes);
app.use('/api/modifications', modificationRoutes);

// Temporary authentication test route
app.get('/api/auth/test', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Auth route is working!'
    });
});

// Handle unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found.'
    });
});

// Error handler
app.use(errorHandler);

// Start server
if (require.main === module) {
    setupDatabase()
        .then(() => {
            const PORT = process.env.PORT || 3000;

            app.listen(PORT, () => {
                console.log(`Server running on http://localhost:${PORT}`);
            });
        })
        .catch(error => {
            console.error('Unable to start server:', error);
            process.exit(1);
        });
}

module.exports = app;
