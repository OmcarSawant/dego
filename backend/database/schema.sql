-- =====================================================
-- DEGO Platform - Simplified Database Schema
-- Two-sided Marketplace: Creators & Businesses
-- Database: PostgreSQL (Supabase)
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- ENUMS
-- =====================================================

CREATE TYPE user_role AS ENUM ('creator', 'business', 'admin');
CREATE TYPE user_status AS ENUM ('active', 'suspended', 'deleted');
CREATE TYPE verification_status AS ENUM ('unverified', 'pending', 'verified');
CREATE TYPE social_platform AS ENUM ('instagram', 'youtube', 'tiktok', 'twitter');
CREATE TYPE media_type AS ENUM ('image', 'video', 'link');
CREATE TYPE payment_provider AS ENUM ('stripe', 'razorpay');
CREATE TYPE campaign_status AS ENUM ('draft', 'live', 'paused', 'completed');
CREATE TYPE application_status AS ENUM ('applied', 'invited', 'accepted', 'rejected');
CREATE TYPE collaboration_status AS ENUM ('active', 'submitted', 'revision', 'completed', 'cancelled');
CREATE TYPE contract_status AS ENUM ('pending', 'signed', 'terminated');
CREATE TYPE escrow_status AS ENUM ('funded', 'released', 'refunded');
CREATE TYPE transaction_type AS ENUM ('deposit', 'release', 'refund', 'withdrawal');
CREATE TYPE transaction_status AS ENUM ('pending', 'success', 'failed');
CREATE TYPE withdrawal_status AS ENUM ('pending', 'processed', 'failed');
CREATE TYPE notification_type AS ENUM ('campaign', 'payment', 'message', 'system');
CREATE TYPE report_status AS ENUM ('open', 'reviewed', 'closed');
CREATE TYPE kyc_status AS ENUM ('pending', 'approved', 'rejected');

-- =====================================================
-- 1️⃣ CORE TABLES (FOUNDATION)
-- =====================================================

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    primary_role user_role NOT NULL,
    roles JSONB DEFAULT '[]'::jsonb, -- ['creator'], ['business'], or both
    email_verified BOOLEAN DEFAULT FALSE,
    status user_status DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User settings
CREATE TABLE user_settings (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    notification_preferences JSONB DEFAULT '{}'::jsonb,
    general_preferences JSONB DEFAULT '{}'::jsonb,
    language VARCHAR(10) DEFAULT 'en',
    theme VARCHAR(20) DEFAULT 'light',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions (for refresh tokens)
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User tokens (for email verification, password reset, etc.)
CREATE TABLE user_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'email_verification', 'password_reset'
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_user_tokens_token ON user_tokens(token);
CREATE INDEX idx_user_tokens_user_id ON user_tokens(user_id);

-- =====================================================
-- 2️⃣ CREATOR (INFLUENCER) TABLES
-- =====================================================

-- Creator profiles
CREATE TABLE creator_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    display_name VARCHAR(255),
    bio TEXT,
    niche VARCHAR(100),
    country VARCHAR(100),
    avatar_url VARCHAR(500),
    cover_url VARCHAR(500),
    verification_status verification_status DEFAULT 'unverified',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Creator social accounts
CREATE TABLE creator_socials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    platform social_platform NOT NULL,
    handle VARCHAR(255) NOT NULL,
    followers_count BIGINT DEFAULT 0,
    engagement_rate DECIMAL(5,2),
    verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(creator_id, platform)
);

-- Creator portfolio
CREATE TABLE creator_portfolio (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    media_url VARCHAR(500) NOT NULL,
    media_type media_type NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Creator wallets
CREATE TABLE creator_wallets (
    creator_id UUID PRIMARY KEY REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    balance DECIMAL(12,2) DEFAULT 0,
    pending_balance DECIMAL(12,2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 3️⃣ BUSINESS TABLES
-- =====================================================

-- Business profiles
CREATE TABLE business_profiles (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    industry VARCHAR(100),
    website VARCHAR(500),
    description TEXT,
    logo_url VARCHAR(500),
    verification_status verification_status DEFAULT 'unverified',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Business payment methods
CREATE TABLE business_payment_methods (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES business_profiles(user_id) ON DELETE CASCADE,
    provider payment_provider NOT NULL,
    last4 VARCHAR(4),
    brand VARCHAR(50),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 4️⃣ CAMPAIGNS & COLLABORATIONS
-- =====================================================

-- Campaigns
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    business_id UUID NOT NULL REFERENCES business_profiles(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    niche VARCHAR(100),
    budget_min DECIMAL(12,2),
    budget_max DECIMAL(12,2),
    deliverables JSONB DEFAULT '[]'::jsonb,
    status campaign_status DEFAULT 'draft',
    deadline TIMESTAMP,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Campaign applications
CREATE TABLE campaign_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    creator_id UUID NOT NULL REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    status application_status DEFAULT 'applied',
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(campaign_id, creator_id)
);

-- Collaborations (the "money table")
CREATE TABLE collaborations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
    creator_id UUID NOT NULL REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    business_id UUID NOT NULL REFERENCES business_profiles(user_id) ON DELETE CASCADE,
    status collaboration_status DEFAULT 'active',
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    UNIQUE(campaign_id, creator_id)
);

-- =====================================================
-- 5️⃣ CONTRACTS
-- =====================================================

-- Contracts
CREATE TABLE contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collaboration_id UUID NOT NULL REFERENCES collaborations(id) ON DELETE CASCADE,
    terms TEXT,
    signed_by_creator BOOLEAN DEFAULT FALSE,
    signed_by_business BOOLEAN DEFAULT FALSE,
    status contract_status DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 6️⃣ CHAT & COMMUNICATION
-- =====================================================

-- Chat threads
CREATE TABLE chat_threads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    creator_id UUID NOT NULL REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    business_id UUID NOT NULL REFERENCES business_profiles(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(campaign_id, creator_id, business_id)
);

-- Chat messages
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    thread_id UUID NOT NULL REFERENCES chat_threads(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT,
    attachment_url VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 7️⃣ PAYMENTS & ESCROW (CRITICAL)
-- =====================================================

-- Escrows
CREATE TABLE escrows (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collaboration_id UUID NOT NULL REFERENCES collaborations(id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status escrow_status DEFAULT 'funded',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Transactions
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    escrow_id UUID REFERENCES escrows(id) ON DELETE SET NULL,
    from_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    to_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    amount DECIMAL(12,2) NOT NULL,
    type transaction_type NOT NULL,
    status transaction_status DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Withdrawals
CREATE TABLE withdrawals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    creator_id UUID NOT NULL REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    amount DECIMAL(12,2) NOT NULL,
    status withdrawal_status DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP
);

-- =====================================================
-- 8️⃣ NOTIFICATIONS
-- =====================================================

-- Notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    payload JSONB DEFAULT '{}'::jsonb,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Push subscriptions
CREATE TABLE push_subscriptions (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    subscription JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, subscription)
);

-- =====================================================
-- 9️⃣ ANALYTICS
-- =====================================================

-- Creator analytics
CREATE TABLE creator_analytics (
    creator_id UUID PRIMARY KEY REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    total_earnings DECIMAL(12,2) DEFAULT 0,
    campaigns_completed INTEGER DEFAULT 0,
    avg_engagement DECIMAL(5,2),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Business analytics
CREATE TABLE business_analytics (
    business_id UUID PRIMARY KEY REFERENCES business_profiles(user_id) ON DELETE CASCADE,
    total_spend DECIMAL(12,2) DEFAULT 0,
    campaigns_run INTEGER DEFAULT 0,
    avg_roi DECIMAL(5,2),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =====================================================
-- 🔟 TRUST, SAFETY & ADMIN
-- =====================================================

-- Reports
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reported_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reason TEXT NOT NULL,
    status report_status DEFAULT 'open',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- KYC verifications
CREATE TABLE kyc_verifications (
    user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    document_type VARCHAR(50),
    document_url VARCHAR(500),
    status kyc_status DEFAULT 'pending',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP
);

-- Support tickets
CREATE TABLE support_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50), -- 'billing', 'technical', 'account', 'other'
    status VARCHAR(20) DEFAULT 'open', -- 'open', 'in_progress', 'resolved', 'closed'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Saved campaigns
CREATE TABLE saved_campaigns (
    creator_id UUID REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (creator_id, campaign_id)
);

-- Hidden campaigns
CREATE TABLE hidden_campaigns (
    creator_id UUID REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (creator_id, campaign_id)
);

-- Saved creators (for businesses)
CREATE TABLE saved_creators (
    business_id UUID REFERENCES business_profiles(user_id) ON DELETE CASCADE,
    creator_id UUID REFERENCES creator_profiles(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (business_id, creator_id)
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================

-- Users
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);

-- Sessions
CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_refresh_token ON sessions(refresh_token);

-- Creator profiles
CREATE INDEX idx_creator_profiles_niche ON creator_profiles(niche);
CREATE INDEX idx_creator_profiles_verification ON creator_profiles(verification_status);

-- Creator socials
CREATE INDEX idx_creator_socials_creator_id ON creator_socials(creator_id);
CREATE INDEX idx_creator_socials_platform ON creator_socials(platform);

-- Business profiles
CREATE INDEX idx_business_profiles_industry ON business_profiles(industry);

-- Campaigns
CREATE INDEX idx_campaigns_business_id ON campaigns(business_id);
CREATE INDEX idx_campaigns_status ON campaigns(status);
CREATE INDEX idx_campaigns_niche ON campaigns(niche);

-- Campaign applications
CREATE INDEX idx_campaign_applications_campaign_id ON campaign_applications(campaign_id);
CREATE INDEX idx_campaign_applications_creator_id ON campaign_applications(creator_id);
CREATE INDEX idx_campaign_applications_status ON campaign_applications(status);

-- Collaborations
CREATE INDEX idx_collaborations_campaign_id ON collaborations(campaign_id);
CREATE INDEX idx_collaborations_creator_id ON collaborations(creator_id);
CREATE INDEX idx_collaborations_business_id ON collaborations(business_id);
CREATE INDEX idx_collaborations_status ON collaborations(status);

-- Chat threads
CREATE INDEX idx_chat_threads_creator_id ON chat_threads(creator_id);
CREATE INDEX idx_chat_threads_business_id ON chat_threads(business_id);

-- Chat messages
CREATE INDEX idx_chat_messages_thread_id ON chat_messages(thread_id);
CREATE INDEX idx_chat_messages_created_at ON chat_messages(created_at DESC);

-- Escrows
CREATE INDEX idx_escrows_collaboration_id ON escrows(collaboration_id);
CREATE INDEX idx_escrows_status ON escrows(status);

-- Transactions
CREATE INDEX idx_transactions_from_user_id ON transactions(from_user_id);
CREATE INDEX idx_transactions_to_user_id ON transactions(to_user_id);
CREATE INDEX idx_transactions_type ON transactions(type);

-- Notifications
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- =====================================================
-- TRIGGERS FOR UPDATED_AT
-- =====================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Function for atomic wallet balance updates
CREATE OR REPLACE FUNCTION increment_wallet_balance(row_id UUID, column_name TEXT, increment_by NUMERIC)
RETURNS VOID AS $$
BEGIN
    EXECUTE format('UPDATE creator_wallets SET %I = %I + $1, updated_at = CURRENT_TIMESTAMP WHERE creator_id = $2', column_name, column_name)
    USING increment_by, row_id;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_campaigns_updated_at BEFORE UPDATE ON campaigns FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_escrows_updated_at BEFORE UPDATE ON escrows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_creator_wallets_updated_at BEFORE UPDATE ON creator_wallets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_creator_analytics_updated_at BEFORE UPDATE ON creator_analytics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_business_analytics_updated_at BEFORE UPDATE ON business_analytics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- COMMENTS
-- =====================================================

COMMENT ON TABLE users IS 'Core user accounts - one identity per person/company';
COMMENT ON TABLE creator_profiles IS 'Influencer/creator profile information';
COMMENT ON TABLE business_profiles IS 'Business/brand profile information';
COMMENT ON TABLE campaigns IS 'Sponsorship campaigns created by businesses';
COMMENT ON TABLE collaborations IS 'The money table - active deals between creators and businesses';
COMMENT ON TABLE escrows IS 'Escrow payment system for secure transactions';
COMMENT ON TABLE transactions IS 'All financial transactions in the platform';
COMMENT ON TABLE chat_threads IS 'Communication channels between creators and businesses';
