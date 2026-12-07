import { PAGINATION } from '../config/constants.js';

/**
 * Format success response
 * @param {Object} data - Response data
 * @param {String} message - Success message
 * @returns {Object}
 */
const successResponse = (data = null, message = 'Success') => {
    return {
        success: true,
        message,
        data
    };
};

/**
 * Format error response
 * @param {String} message - Error message
 * @param {Array} errors - Array of error details
 * @returns {Object}
 */
const errorResponse = (message = 'An error occurred', errors = []) => {
    return {
        success: false,
        message,
        errors
    };
};

/**
 * Format paginated response
 * @param {Array} data - Array of items
 * @param {Number} page - Current page
 * @param {Number} limit - Items per page
 * @param {Number} total - Total items count
 * @returns {Object}
 */
const paginatedResponse = (data, page, limit, total) => {
    return {
        success: true,
        data,
        pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / limit),
            hasMore: page * limit < total
        }
    };
};

/**
 * Get pagination parameters from request
 * @param {Object} req - Express request
 * @returns {Object} { page, limit, offset }
 */
const getPaginationParams = (req) => {
    const page = Math.max(1, parseInt(req.query.page) || PAGINATION.DEFAULT_PAGE);
    const limit = Math.min(
        parseInt(req.query.limit) || PAGINATION.DEFAULT_LIMIT,
        PAGINATION.MAX_LIMIT
    );
    const offset = (page - 1) * limit;

    return { page, limit, offset };
};

/**
 * Generate random string
 * @param {Number} length
 * @returns {String}
 */
const generateRandomString = (length = 32) => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

/**
 * Calculate engagement rate
 * @param {Number} engagements - Total engagements (likes + comments + shares)
 * @param {Number} followers - Total followers
 * @returns {Number} Engagement rate percentage
 */
const calculateEngagementRate = (engagements, followers) => {
    if (followers === 0) return 0;
    return parseFloat(((engagements / followers) * 100).toFixed(2));
};

/**
 * Format currency
 * @param {Number} amount
 * @param {String} currency
 * @returns {String}
 */
const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency
    }).format(amount);
};

/**
 * Sleep/delay function
 * @param {Number} ms - Milliseconds to sleep
 * @returns {Promise}
 */
const sleep = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Remove undefined/null values from object
 * @param {Object} obj
 * @returns {Object}
 */
const cleanObject = (obj) => {
    return Object.fromEntries(
        Object.entries(obj).filter(([_, v]) => v != null)
    );
};

export { 
    successResponse,
    errorResponse,
    paginatedResponse,
    getPaginationParams,
    generateRandomString,
    calculateEngagementRate,
    formatCurrency,
    sleep,
    cleanObject
 };
