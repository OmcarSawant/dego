import express from 'express';
import { authenticate } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import { successResponse } from '../utils/helpers.js';
import logger from '../utils/logger.js';

const router = express.Router();

// All upload routes require authentication
router.use(authenticate);

/**
 * @route   POST /api/upload/image
 * @desc    Upload an image
 * @access  Private
 */
router.post('/image', upload.single('image'), (req, res, next) => {
    try {
        if (!req.file) {
            throw new Error('No file uploaded');
        }

        const fileUrl = `/uploads/${req.file.filename}`;

        logger.info('Image uploaded', {
            userId: req.user.userId,
            filename: req.file.filename
        });

        res.json(successResponse({
            url: fileUrl,
            filename: req.file.filename,
            mimetype: req.file.mimetype,
            size: req.file.size
        }, 'Image uploaded successfully'));
    } catch (error) {
        next(error);
    }
});

/**
 * @route   POST /api/upload/media
 * @desc    Upload multiple media files (Limit 5)
 * @access  Private
 */
router.post('/media', upload.array('media', 5), (req, res, next) => {
    try {
        if (!req.files || req.files.length === 0) {
            throw new Error('No files uploaded');
        }

        const files = req.files.map(file => ({
            url: `/uploads/${file.filename}`,
            filename: file.filename,
            mimetype: file.mimetype,
            size: file.size
        }));

        logger.info('Multiple files uploaded', {
            userId: req.user.userId,
            count: req.files.length
        });

        res.json(successResponse({ files }, 'Media uploaded successfully'));
    } catch (error) {
        next(error);
    }
});

export default router;
