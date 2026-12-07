import jwt from 'jsonwebtoken';

// Validate JWT secrets
if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required');
}

if (!process.env.JWT_REFRESH_SECRET) {
    throw new Error('JWT_REFRESH_SECRET is required');
}

const JWT_CONFIG = {
    secret: process.env.JWT_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
};

/**
 * Generate access token
 * @param {Object} payload - Token payload (userId, email, role)
 * @returns {String} JWT token
 */
const generateAccessToken = (payload) => {
    return jwt.sign(payload, JWT_CONFIG.secret, {
        expiresIn: JWT_CONFIG.expiresIn
    });
};

/**
 * Generate refresh token
 * @param {Object} payload - Token payload (userId)
 * @returns {String} JWT refresh token
 */
const generateRefreshToken = (payload) => {
    return jwt.sign(payload, JWT_CONFIG.refreshSecret, {
        expiresIn: JWT_CONFIG.refreshExpiresIn
    });
};

/**
 * Verify access token
 * @param {String} token - JWT token
 * @returns {Object} Decoded payload
 */
const verifyAccessToken = (token) => {
    try {
        return jwt.verify(token, JWT_CONFIG.secret);
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};

/**
 * Verify refresh token
 * @param {String} token - JWT refresh token
 * @returns {Object} Decoded payload
 */
const verifyRefreshToken = (token) => {
    try {
        return jwt.verify(token, JWT_CONFIG.refreshSecret);
    } catch (error) {
        throw new Error('Invalid or expired refresh token');
    }
};

export {
    JWT_CONFIG,
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken
};
