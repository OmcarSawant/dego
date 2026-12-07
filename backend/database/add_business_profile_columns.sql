-- Migration: Add missing columns to business_profiles
-- These columns are needed by the profile editing UI

ALTER TABLE business_profiles ADD COLUMN IF NOT EXISTS cover_url VARCHAR(500);
ALTER TABLE business_profiles ADD COLUMN IF NOT EXISTS location VARCHAR(255);
ALTER TABLE business_profiles ADD COLUMN IF NOT EXISTS company_size VARCHAR(100);
ALTER TABLE business_profiles ADD COLUMN IF NOT EXISTS mission TEXT;
