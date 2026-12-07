import { body, param, query } from 'express-validator';
import { isValidPassword } from '../utils/validators.js';

/**
 * Validation rules for authentication
 */
const authValidation = {
    register: [
        body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Valid email is required'),
        body('password')
            .custom((value) => {
                const result = isValidPassword(value);
                if (!result.valid) {
                    throw new Error(result.message);
                }
                return true;
            }),
        body('role')
            .isIn(['creator', 'business', 'admin'])
            .withMessage('Role must be either creator, business or admin')
    ],

    login: [
        body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Valid email is required'),
        body('password')
            .notEmpty()
            .withMessage('Password is required')
    ],

    refreshToken: [
        body('refreshToken')
            .notEmpty()
            .withMessage('Refresh token is required')
    ],

    forgotPassword: [
        body('email')
            .isEmail()
            .normalizeEmail()
            .withMessage('Valid email is required')
    ],

    resetPassword: [
        body('token')
            .notEmpty()
            .withMessage('Reset token is required'),
        body('password')
            .custom((value) => {
                const result = isValidPassword(value);
                if (!result.valid) {
                    throw new Error(result.message);
                }
                return true;
            })
    ]
};

/**
 * Validation rules for user operations
 */
const userValidation = {
    updateBasicInfo: [
        body('displayName')
            .optional()
            .trim()
            .isLength({ min: 2, max: 255 })
            .withMessage('Display name must be between 2 and 255 characters'),
        body('bio')
            .optional()
            .trim()
            .isLength({ max: 1000 })
            .withMessage('Bio must not exceed 1000 characters')
    ]
};

/**
 * Validation rules for campaigns
 */
const campaignValidation = {
    create: [
        body('title')
            .trim()
            .notEmpty()
            .isLength({ min: 5, max: 255 })
            .withMessage('Title must be between 5 and 255 characters'),
        body('description')
            .optional()
            .trim()
            .isLength({ max: 5000 })
            .withMessage('Description must not exceed 5000 characters'),
        body('budgetMin')
            .optional()
            .isFloat({ min: 0 })
            .withMessage('Budget min must be a positive number'),
        body('budgetMax')
            .optional()
            .isFloat({ min: 0 })
            .withMessage('Budget max must be a positive number'),
        body('niche')
            .optional()
            .trim()
            .isLength({ max: 100 })
            .withMessage('Niche must not exceed 100 characters')
    ],

    update: [
        param('id')
            .isUUID()
            .withMessage('Invalid campaign ID'),
        body('title')
            .optional()
            .trim()
            .isLength({ min: 5, max: 255 })
            .withMessage('Title must be between 5 and 255 characters'),
        body('description')
            .optional()
            .trim()
            .isLength({ max: 5000 })
            .withMessage('Description must not exceed 5000 characters')
    ]
};

/**
 * Validation rules for messages
 */
const messageValidation = {
    send: [
        body('threadId')
            .isUUID()
            .withMessage('Invalid thread ID'),
        body('message')
            .trim()
            .notEmpty()
            .isLength({ max: 5000 })
            .withMessage('Message must not exceed 5000 characters')
    ]
};

/**
 * Validation rules for payments
 */
const paymentValidation = {
    create: [
        body('collaborationId')
            .isUUID()
            .withMessage('Invalid collaboration ID'),
        body('amount')
            .isFloat({ min: 0.01 })
            .withMessage('Amount must be greater than 0')
    ]
};

/**
 * Validation rules for pagination
 */
const paginationValidation = [
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be a positive integer'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100')
];

export {
    authValidation,
    userValidation,
    campaignValidation,
    messageValidation,
    paymentValidation,
    paginationValidation
};
