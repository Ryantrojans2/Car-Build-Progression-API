function errorHandler(error, req, res, next) {
    console.error(error);

    let statusCode = error.statusCode || 500;
    let message = error.message || 'Internal server error';

    if (error.name === 'SequelizeValidationError') {
        statusCode = 400;
        message = error.errors.map(item => item.message).join(', ');
    }

    if (error.name === 'SequelizeForeignKeyConstraintError') {
        statusCode = 400;
        message = 'The related car or build does not exist.';
    }

    if (error.name === 'SequelizeDatabaseError') {
        statusCode = 400;
        message = 'Invalid database request.';
    }

    res.status(statusCode).json({
        success: false,
        message
    });
}

module.exports = errorHandler;