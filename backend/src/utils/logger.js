import morgan from 'morgan';

/**
 * Custom logger using morgan
 */
const logger = morgan('combined', {
    skip: (req, res) => {
        // Skip logging for health check endpoints
        return req.url === '/health' || req.url === '/api/health';
    }
});

/**
 * Log info message
 * @param {String} message
 * @param {Object} meta - Additional metadata
 */
const info = (message, meta = {}) => {
    console.log(JSON.stringify({
        level: 'info',
        message,
        timestamp: new Date().toISOString(),
        ...meta
    }));
};

/**
 * Log error message
 * @param {String} message
 * @param {Error} error
 * @param {Object} meta - Additional metadata
 */
const error = (message, err = null, meta = {}) => {
    console.error(JSON.stringify({
        level: 'error',
        message,
        error: err ? {
            message: err.message,
            stack: err.stack
        } : null,
        timestamp: new Date().toISOString(),
        ...meta
    }));
};

/**
 * Log warning message
 * @param {String} message
 * @param {Object} meta - Additional metadata
 */
const warn = (message, meta = {}) => {
    console.warn(JSON.stringify({
        level: 'warn',
        message,
        timestamp: new Date().toISOString(),
        ...meta
    }));
};

/**
 * Log debug message (only in development)
 * @param {String} message
 * @param {Object} meta - Additional metadata
 */
const debug = (message, meta = {}) => {
    if (process.env.NODE_ENV === 'development') {
        console.log(JSON.stringify({
            level: 'debug',
            message,
            timestamp: new Date().toISOString(),
            ...meta
        }));
    }
};

const loggerModule = {
    logger,
    info,
    error,
    warn,
    debug
};

export {
    logger,
    info,
    error,
    warn,
    debug
};

export default loggerModule;
