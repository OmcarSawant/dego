import { verifyAccessToken } from '../config/jwt.js';
import { errorResponse } from '../utils/helpers.js';
import logger from '../utils/logger.js';

/**
 * Authentication middleware - Verify JWT token
 * Attaches user info to req.user if valid
 */
const authenticate = async (req, res, next) => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json(
                errorResponse('Access token required')
            );
        }

        const token = authHeader.substring(7); // Remove 'Bearer ' prefix

        // Verify token
        const decoded = verifyAccessToken(token);

        // Attach user info to request
        req.user = {
            id: decoded.userId,
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role
        };

        next();
    } catch (error) {
        // Log as warn to avoid noisy stack traces in terminal for standard auth failures
        logger.warn(`[Auth] Authentication failed: ${error.message}`);
        
        return res.status(401).json(
            errorResponse('Invalid or expired token')
        );
    }
};

/**
 * Optional authentication middleware
 * Attaches user info if token is present, but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (authHeader && authHeader.startsWith('Bearer ')) {
            const token = authHeader.substring(7);
            const decoded = verifyAccessToken(token);

            req.user = {
                id: decoded.userId,
                userId: decoded.userId,
                email: decoded.email,
                role: decoded.role
            };
        }

        next();
    } catch (error) {
        // Don't fail if token is invalid, just continue without user
        next();
    }
};

export { 
    authenticate,
    optionalAuth
 };
