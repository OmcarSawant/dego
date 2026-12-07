// Application constants

// User roles
const USER_ROLES = {
    CREATOR: 'creator',
    BUSINESS: 'business',
    ADMIN: 'admin'
};

// User statuses
const USER_STATUS = {
    ACTIVE: 'active',
    SUSPENDED: 'suspended',
    DELETED: 'deleted'
};

// Verification statuses
const VERIFICATION_STATUS = {
    UNVERIFIED: 'unverified',
    PENDING: 'pending',
    VERIFIED: 'verified'
};

// Social platforms
const SOCIAL_PLATFORMS = {
    INSTAGRAM: 'instagram',
    YOUTUBE: 'youtube',
    TIKTOK: 'tiktok',
    TWITTER: 'twitter'
};

// Media types
const MEDIA_TYPE = {
    IMAGE: 'image',
    VIDEO: 'video',
    LINK: 'link'
};

// Payment providers
const PAYMENT_PROVIDER = {
    STRIPE: 'stripe',
    RAZORPAY: 'razorpay'
};

// Campaign statuses
const CAMPAIGN_STATUS = {
    DRAFT: 'draft',
    LIVE: 'live',
    PAUSED: 'paused',
    COMPLETED: 'completed'
};

// Application statuses
const APPLICATION_STATUS = {
    APPLIED: 'applied',
    INVITED: 'invited',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected'
};

// Collaboration statuses
const COLLABORATION_STATUS = {
    ACTIVE: 'active',
    SUBMITTED: 'submitted',
    REVISION: 'revision',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled'
};

// Contract statuses
const CONTRACT_STATUS = {
    PENDING: 'pending',
    SIGNED: 'signed',
    TERMINATED: 'terminated'
};

// Escrow statuses
const ESCROW_STATUS = {
    FUNDED: 'funded',
    RELEASED: 'released',
    REFUNDED: 'refunded'
};

// Transaction types
const TRANSACTION_TYPE = {
    DEPOSIT: 'deposit',
    RELEASE: 'release',
    REFUND: 'refund',
    WITHDRAWAL: 'withdrawal'
};

// Transaction statuses
const TRANSACTION_STATUS = {
    PENDING: 'pending',
    SUCCESS: 'success',
    FAILED: 'failed'
};

// Withdrawal statuses
const WITHDRAWAL_STATUS = {
    PENDING: 'pending',
    PROCESSED: 'processed',
    FAILED: 'failed'
};

// Notification types
const NOTIFICATION_TYPE = {
    CAMPAIGN: 'campaign',
    PAYMENT: 'payment',
    MESSAGE: 'message',
    SYSTEM: 'system'
};

// Report statuses
const REPORT_STATUS = {
    OPEN: 'open',
    REVIEWED: 'reviewed',
    CLOSED: 'closed'
};

// KYC statuses
const KYC_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected'
};

// Pagination defaults
const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100
};

// File upload limits
const FILE_UPLOAD = {
    MAX_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 5242880, // 5MB
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    ALLOWED_VIDEO_TYPES: ['video/mp4', 'video/webm'],
    ALLOWED_DOCUMENT_TYPES: ['application/pdf']
};

// Rate limiting
const RATE_LIMIT = {
    WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000, // 15 minutes
    MAX_REQUESTS: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
};

// Creator Niches
const NICHES = [
    'Lifestyle',
    'Tech & Gaming',
    'Fashion & Beauty',
    'Fitness & Health',
    'Food & Cooking',
    'Travel & Adventure',
    'Education & Learning',
    'Entertainment',
    'Finance & Business',
    'Art & Design',
    'Music',
    'Sports',
    'Parenting',
    'Other'
];

export {
    USER_ROLES,
    USER_STATUS,
    VERIFICATION_STATUS,
    SOCIAL_PLATFORMS,
    MEDIA_TYPE,
    PAYMENT_PROVIDER,
    CAMPAIGN_STATUS,
    APPLICATION_STATUS,
    COLLABORATION_STATUS,
    CONTRACT_STATUS,
    ESCROW_STATUS,
    TRANSACTION_TYPE,
    TRANSACTION_STATUS,
    WITHDRAWAL_STATUS,
    NOTIFICATION_TYPE,
    REPORT_STATUS,
    KYC_STATUS,
    PAGINATION,
    FILE_UPLOAD,
    RATE_LIMIT,
    NICHES
};
