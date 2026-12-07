import logger from '../utils/logger.js';
import { errorResponse } from '../utils/helpers.js';

/**
 * Global error handler middleware
 */
const errorHandler = (err, req, res, next) => {
    // Log error
    console.error('[GlobalErrorHandler] Error caught:', err);
    console.error('[GlobalErrorHandler] Error type:', typeof err);
    console.error('[GlobalErrorHandler] Error properties:', Object.keys(err || {}));

    logger.error('Error occurred', err, {
        path: req.path,
        method: req.method,
        userId: req.user?.id || req.user?.userId
    });

    // Default error
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal server error';

    // Handle specific error types
    if (err.name === 'ValidationError') {
        statusCode = 400;
        message = 'Validation failed';
    } else if (err.name === 'UnauthorizedError') {
        statusCode = 401;
        message = 'Unauthorized access';
    } else if (err.code === '23505') { // PostgreSQL unique violation
        statusCode = 409;
        message = 'You have already applied to this campaign';
    } else if (err.code === '23503') { // PostgreSQL foreign key violation
        statusCode = 400;
        message = 'Invalid reference';
    } else if (err.code === 'PGRST116') {
        statusCode = 404;
        message = 'Record not found';
    }

    // Ensure message is a string and not empty
    const finalMessage = typeof message === 'string' && message.length > 0 ? message : 'An unexpected error occurred';

    // Send error response
    res.status(statusCode).json(
        errorResponse(
            finalMessage,
            process.env.NODE_ENV === 'production' ? [] : [{
                stack: err.stack,
                details: err.details,
                hint: err.hint,
                code: err.code
            }]
        )
    );
};

/**
 * 404 Not Found handler
 */
const notFoundHandler = (req, res) => {
    res.status(404).json(
        errorResponse(`Route ${req.method} ${req.path} not found`)
    );
};

export {
    errorHandler,
    notFoundHandler
};
