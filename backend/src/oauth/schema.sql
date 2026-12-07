-- Database Schema for Influencer OAuth and Metrics Snapshot Feature

-- 1. Enum for supported platforms
CREATE TYPE platform_type AS ENUM ('instagram', 'youtube', 'tiktok');

-- 2. Table: influencer_platform_accounts
CREATE TABLE influencer_platform_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- references your users table
    platform platform_type NOT NULL,
    platform_user_id TEXT NOT NULL,
    access_token TEXT NOT NULL, -- encrypted
    refresh_token TEXT, -- encrypted, optional as some platforms may not provide one
    expires_at TIMESTAMP WITH TIME ZONE,
    connected_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Ensure a user can only connect one account per platform type
    CONSTRAINT unique_user_platform UNIQUE (user_id, platform),
    -- Ensure a platform account is only connected to one DEGO user
    CONSTRAINT unique_platform_user_id UNIQUE (platform, platform_user_id)
);

-- Index for fast lookup by user_id
CREATE INDEX idx_influencer_platform_accounts_user_id ON influencer_platform_accounts(user_id);

-- 3. Table: influencer_metrics_snapshot
CREATE TABLE influencer_metrics_snapshot (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- references your users table
    platform platform_type NOT NULL,
    followers INTEGER DEFAULT 0,
    avg_views INTEGER DEFAULT 0,
    avg_likes INTEGER DEFAULT 0,
    avg_comments INTEGER DEFAULT 0,
    engagement_rate FLOAT DEFAULT 0.0,
    snapshot_date DATE DEFAULT CURRENT_DATE,

    -- Typically we only want one snapshot per user per platform per day
    CONSTRAINT unique_snapshot_per_day UNIQUE (user_id, platform, snapshot_date)
);

-- Fast lookup for dashboards and charting
CREATE INDEX idx_metrics_user_platform_date ON influencer_metrics_snapshot(user_id, platform, snapshot_date DESC);
