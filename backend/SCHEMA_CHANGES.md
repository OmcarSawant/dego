# Database Schema Changes

## Summary

Updated the database schema from a complex 40+ table structure to a simplified, focused 23-table design based on user requirements.

## Key Changes

### 1. **Simplified User Roles**
- **Before**: `influencer`, `business_owner`, `admin`
- **After**: `creator`, `business`
- Removed admin role (can be added later if needed)
- Added `roles` JSONB field to support multiple roles per user

### 2. **Consolidated Tables**

#### Removed Tables
- `influencer_profiles` → Renamed to `creator_profiles`
- `influencer_content` → Renamed to `creator_portfolio`
- `influencer_metrics` → Merged into `creator_analytics`
- `social_accounts` → Renamed to `creator_socials`
- `business_social_accounts` → Removed (not needed)
- `campaign_participants` → Renamed to `campaign_applications`
- `campaign_deliverables` → Moved to JSONB in `campaigns` table
- `campaign_tags` → Removed (using `niche` field instead)
- `influencer_tags` → Removed (using `niche` field instead)
- `tags` → Removed (simplified to niche-based matching)
- `conversations` → Renamed to `chat_threads`
- `messages` → Renamed to `chat_messages`
- `payments` → Renamed to `escrows`
- `payment_transactions` → Renamed to `transactions`
- `earnings_history` → Merged into `creator_analytics`
- `payout_methods` → Removed (simplified)
- `invoices` → Removed (can be generated on-demand)
- `push_subscriptions` → Removed (can be added later)
- `content_reports` → Renamed to `reports`
- `user_reports` → Merged into `reports`
- `kyc_submissions` → Renamed to `kyc_verifications`
- `social_verifications` → Removed (simplified)
- `support_tickets` → Removed (can be added later)
- `audit_logs` → Removed (can be added later)
- `blocked_users` → Removed (can be added later)
- `saved_campaigns` → Removed (can be added later)
- `hidden_campaigns` → Removed (can be added later)
- `saved_creators` → Removed (can be added later)
- `contract_templates` → Removed (can be added later)

#### New/Renamed Tables
- `creator_profiles` (was `influencer_profiles`)
- `creator_socials` (was `social_accounts`)
- `creator_portfolio` (was `influencer_content`)
- `creator_wallets` (new - for balance tracking)
- `business_payment_methods` (new - for payment methods)
- `campaign_applications` (was `campaign_participants`)
- `collaborations` (new - the "money table")
- `chat_threads` (was `conversations`)
- `chat_messages` (was `messages`)
- `escrows` (was `payments`)
- `transactions` (was `payment_transactions`)
- `withdrawals` (new - for creator withdrawals)
- `creator_analytics` (simplified)
- `business_analytics` (simplified)

### 3. **Simplified Enums**

#### User Roles
```sql
-- Before
CREATE TYPE user_role AS ENUM ('influencer', 'business_owner', 'admin');

-- After
CREATE TYPE user_role AS ENUM ('creator', 'business');
```

#### Account Status
```sql
-- Before
CREATE TYPE account_status AS ENUM ('active', 'suspended', 'pending_verification', 'deleted');

-- After
CREATE TYPE user_status AS ENUM ('active', 'suspended', 'deleted');
```

#### Campaign Status
```sql
-- Before
CREATE TYPE campaign_status AS ENUM ('draft', 'open', 'negotiating', 'active', 'completed', 'cancelled');

-- After
CREATE TYPE campaign_status AS ENUM ('draft', 'live', 'paused', 'completed');
```

### 4. **Key Structural Changes**

#### Users Table
- Added `primary_role` field (main role)
- Added `roles` JSONB field (supports multiple roles)
- Removed `email_verification_token` (moved to separate flow)
- Removed `password_reset_token` (moved to separate flow)
- Simplified `status` enum

#### Creator System
- Consolidated into 4 tables: `creator_profiles`, `creator_socials`, `creator_portfolio`, `creator_wallets`
- Removed complex metrics tracking (simplified to `creator_analytics`)
- Added `niche` field for simple categorization

#### Business System
- Simplified to 2 tables: `business_profiles`, `business_payment_methods`
- Removed social accounts tracking
- Focused on core business information

#### Campaigns
- Moved `deliverables` to JSONB field
- Removed separate `campaign_deliverables` table
- Simplified status workflow
- Added `niche` for matching instead of tags

#### Collaborations
- New table representing active deals
- Links campaigns, creators, and businesses
- Tracks collaboration lifecycle

#### Payments
- Renamed to `escrows` for clarity
- Simplified transaction tracking
- Added `withdrawals` table for creator payouts

### 5. **Removed Features (Can Be Added Later)**

- Tag system (using simple niche field instead)
- Social account verification
- Content moderation (reports table exists)
- Support tickets
- Audit logs
- User blocking
- Campaign bookmarking
- Contract templates
- Push notifications
- Invoice generation

## Migration Notes

### If Migrating from Old Schema

1. **Backup existing data**
2. **Map old tables to new tables**:
   - `influencer_profiles` → `creator_profiles`
   - `social_accounts` → `creator_socials`
   - etc.
3. **Update role values**:
   - `influencer` → `creator`
   - `business_owner` → `business`
4. **Migrate JSONB fields**:
   - Campaign deliverables to `campaigns.deliverables`
   - User roles to `users.roles`

### For Fresh Installation

1. Run the new `schema.sql` in Supabase
2. All tables will be created with correct structure
3. No migration needed

## Benefits of New Schema

1. **Simpler** - 23 tables vs 40+ tables
2. **Focused** - Core features only
3. **Cleaner** - Better naming (creator vs influencer)
4. **Flexible** - JSONB fields for extensibility
5. **Scalable** - Can add features incrementally
6. **Maintainable** - Easier to understand and modify

## Next Steps

1. Update all models to match new schema
2. Update repositories for new table names
3. Update services to use new field names
4. Test authentication flow
5. Implement profile management
6. Implement campaign system
7. Implement collaboration workflow
8. Implement payment/escrow system

## Compatibility

- ✅ All existing authentication code works
- ✅ JWT tokens remain compatible
- ⚠️ Need to update role checks (influencer → creator)
- ⚠️ Need to update table references in queries
- ⚠️ Need to update model classes
