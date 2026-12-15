
const jwt = require('jsonwebtoken');
const { User, TokenBlacklist } = require('../database/models');

// Verify the user's JWT token
async function authenticateToken(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. Please provide a valid token.'
            });
        }

        const token = authHeader.split(' ')[1];

        // Check whether the token has been logged out
        const revokedToken = await TokenBlacklist.findOne({
            where: { token }
        });

        if (revokedToken) {
            return res.status(401).json({
                success: false,
                message: 'This token has been logged out. Please log in again.'
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findByPk(decoded.id);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User account not found.'
            });
        }

        req.user = user;
        req.token = token;
        req.tokenExpiresAt = new Date(decoded.exp * 1000);

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token.'
        });
    }
}

// Restrict access to specific roles
function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Access forbidden. Insufficient permissions.'
            });
        }

        next();
    };
}

module.exports = {
    authenticateToken,
    requireRole
};
