import 'dotenv/config';
import app from './src/app.js';
import logger from './src/utils/logger.js';

import { initSocket } from './src/utils/socket.js';

// Get port from environment
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Start server
const server = app.listen(PORT, () => {
    logger.info(`🚀 DEGO Backend Server started`, {
        port: PORT,
        environment: NODE_ENV,
        timestamp: new Date().toISOString()
    });

    console.log(`\n✅ Server is running on port ${PORT}`);
    console.log(`📍 Environment: ${NODE_ENV}`);
    console.log(`🌐 API URL: http://localhost:${PORT}/api`);
    console.log(`💚 Health check: http://localhost:${PORT}/api/health\n`);
});

// Initialize socket.io
initSocket(server);

// Graceful shutdown
process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    logger.info('SIGINT signal received: closing HTTP server');
    server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
    });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    logger.error('Unhandled Promise Rejection', err);
    server.close(() => {
        process.exit(1);
    });
});

export default server;
