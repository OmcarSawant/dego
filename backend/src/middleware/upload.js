import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { FILE_UPLOAD } from '../config/constants.js';

// Define storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Ensure this directory exists
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    if (FILE_UPLOAD.ALLOWED_IMAGE_TYPES.includes(file.mimetype) ||
        FILE_UPLOAD.ALLOWED_VIDEO_TYPES.includes(file.mimetype) ||
        FILE_UPLOAD.ALLOWED_DOCUMENT_TYPES.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('File type not supported'), false);
    }
};

const upload = multer({
    storage: storage,
    limits: {
        fileSize: FILE_UPLOAD.MAX_SIZE
    },
    fileFilter: fileFilter
});

export default upload;
