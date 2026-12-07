import express from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import settingsRoutes from './settings.routes.js';
import notificationsRoutes from './notifications.routes.js';
import chatRoutes from './chat.routes.js';
import searchRoutes from './search.routes.js';
import creatorRoutes from './creator.routes.js';
import businessRoutes from './business.routes.js';
import paymentsRoutes from './payments.routes.js';
import verificationRoutes from './verification.routes.js';
import moderationRoutes from './moderation.routes.js';
import adminRoutes from './admin.routes.js';
import uploadRoutes from './upload.routes.js';

const router = express.Router();

// Health check
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'DEGO API is running',
        timestamp: new Date().toISOString()
    });
});

// Mount routes
router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/settings', settingsRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/chat', chatRoutes);
router.use('/search', searchRoutes);
router.use('/creator', creatorRoutes);
router.use('/business', businessRoutes);
router.use('/payments', paymentsRoutes);
router.use('/verification', verificationRoutes);
router.use('/moderation', moderationRoutes);
router.use('/admin', adminRoutes);
router.use('/upload', uploadRoutes);

export default router;
