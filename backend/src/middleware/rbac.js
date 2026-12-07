import { USER_ROLES } from '../config/constants.js';
import { errorResponse } from '../utils/helpers.js';

/**
 * Role-based access control middleware
 * @param {Array} allowedRoles - Array of allowed roles
 * @returns {Function} Express middleware
 */
const requireRole = (allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json(
                errorResponse('Authentication required')
            );
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json(
                errorResponse('Access denied. Insufficient permissions.')
            );
        }

        next();
    };
};

/**
 * Require creator role
 */
const requireCreator = requireRole([USER_ROLES.CREATOR]);

/**
 * Require business role
 */
const requireBusiness = requireRole([USER_ROLES.BUSINESS]);

/**
 * Require admin role
 */
const requireAdmin = requireRole([USER_ROLES.ADMIN]);

/**
 * Allow both creator and business roles
 */
const requireUser = requireRole([USER_ROLES.CREATOR, USER_ROLES.BUSINESS]);

export {
    requireRole,
    requireCreator,
    requireBusiness,
    requireAdmin,
    requireUser
};
