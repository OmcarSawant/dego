import express from 'express';
const router = express.Router();

import OAuthController from '../controllers/oauth.controller.js';

// Temporary mock middleware for user auth, replace with your actual JWT/Session middleware
const mockAuthMiddleware = (req, res, next) => {
    // In production, req.user is set by your verification middleware
    req.user = { id: 'd0bed5e2-2a90-4c7b-b0b3-3a1b5b4cb8e0' }; // Mock UUID
    next();
};

// 1. Initiate OAuth login
// e.g. GET /api/oauth/instagram
router.get('/:platform', OAuthController.getAuthUrl);

// 2. Handle callback
// e.g. GET /api/oauth/instagram/callback
// e.g. GET /api/oauth/youtube/callback
router.get('/:platform/callback', mockAuthMiddleware, OAuthController.handleCallback);

// Add centralized error middleware specific to these routes
router.use((err, req, res, next) => {
    console.error(`[OAuth Router] Error:`, err);
    res.status(500).json({
        error: "OAuth Integration Error",
        details: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

export default router;
