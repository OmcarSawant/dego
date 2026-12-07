# DEGO Platform - API Routes Structure

This document outlines all API routes in the backend. Routes marked with ✅ are fully implemented, while 🔲 are still pending implementation.

## Base URL
```
http://localhost:5000/api
```

---

## ✅ Core / Shared APIs (Both Creator & Business)

### `/api/auth` - Authentication
- ✅ `POST /login` - User login
- ✅ `POST /register` - User registration
- ✅ `POST /logout` - User logout
- ✅ `POST /refresh-token` - Refresh access token
- ✅ `POST /verify-email` - Verify email address
- ✅ `POST /resend-verification` - Resend verification email
- ✅ `POST /forgot-password` - Request password reset
- ✅ `POST /reset-password` - Reset password with token
- ✅ `GET /legal/terms` - Get terms of service
- ✅ `GET /legal/privacy` - Get privacy policy
- ✅ `GET /legal/cookies` - Get cookie policy

### `/api/user` - User Management
- ✅ `GET /me` - Get current user profile
- ✅ `PATCH /update-basic-info` - Update basic information
- ✅ `DELETE /delete-account` - Delete user account
- ✅ `POST /switch-role` - Switch between creator/business role
- ✅ `GET /account-status` - Get account status

### `/api/settings` - User Settings
- ✅ `GET /account` - Get account settings
- ✅ `PATCH /account` - Update account settings
- 🔲 `GET /security` - Get security settings
- 🔲 `PATCH /security` - Update security settings
- ✅ `GET /notifications` - Get notification preferences
- ✅ `PATCH /notifications` - Update notification preferences
- 🔲 `GET /preferences` - Get user preferences
- 🔲 `PATCH /preferences` - Update preferences
- ✅ `GET /help-support` - Get help/support info
- ✅ `POST /support-ticket` - Create support ticket
- ✅ `GET /support-ticket/:id` - Get support ticket details

### `/api/notifications` - Notifications
- ✅ `GET /` - Get all notifications
- ✅ `PATCH /mark-read` - Mark notification as read
- ✅ `PATCH /mark-all-read` - Mark all as read
- ✅ `POST /subscribe-push` - Subscribe to push notifications
- ✅ `POST /unsubscribe-push` - Unsubscribe from push

### `/api/chat` - Messaging
- ✅ `GET /threads` - Get all chat threads
- ✅ `GET /threads/:id` - Get specific thread
- ✅ `POST /send-message` - Send message
- ✅ `POST /send-attachment` - Send attachment
- ✅ `PATCH /mark-read` - Mark messages as read
- ✅ `POST /block-user` - Block user
- ✅ `POST /report-user` - Report user

### `/api/search` - Global Search
- ✅ `GET /global` - Search users, campaigns
- ✅ `GET /filters` - Get available filters
- ✅ `GET /suggestions` - Get search suggestions

---

## 🎨 Creator (Influencer) APIs

### `/api/creator/profile` - Creator Profile
- ✅ `GET /` - Get creator profile
- ✅ `PATCH /edit` - Edit profile
- ✅ `POST /upload-avatar` - Upload avatar
- ✅ `POST /upload-cover` - Upload cover image
- ✅ `GET /portfolio` - Get portfolio items
- ✅ `POST /portfolio` - Add portfolio item
- ✅ `DELETE /portfolio/:id` - Delete portfolio item
- ✅ `GET /social-links` - Get social accounts
- ✅ `PATCH /social-links` - Update social accounts

### `/api/creator/feed` - Creator Feed
- ✅ `GET /fyp` - Get personalized campaign feed
- ✅ `GET /discover-businesses` - Discover businesses
- ✅ `POST /save-campaign` - Save campaign
- ✅ `POST /hide-campaign` - Hide campaign from feed
- ✅ `GET /filters` - Get feed filters

### `/api/creator/campaigns` - Creator Campaigns
- ✅ `GET /applied` - Get applied campaigns
- ✅ `GET /invited` - Get campaign invitations
- ✅ `POST /apply/:campaignId` - Apply to campaign
- ✅ `POST /accept-invite/:campaignId` - Accept invitation
- 🔲 `POST /reject-invite/:campaignId` - Reject invitation
- 🔲 `GET /contracts` - Get all contracts
- 🔲 `GET /contracts/:id` - Get contract details

### `/api/creator/collabs` - Collaborations
- ✅ `GET /active` - Get active collaborations
- ✅ `GET /completed` - Get completed collaborations
- ✅ `POST /submit-content` - Submit content deliverable
- 🔲 `POST /request-revision` - Request revision
- ✅ `POST /mark-complete` - Mark collaboration complete

### `/api/creator/wallet` - Wallet & Earnings
- ✅ `GET /balance` - Get current balance
- ✅ `GET /transactions` - Get transaction history
- ✅ `POST /withdraw` - Request withdrawal
- ✅ `GET /payout-methods` - Get payout methods
- ✅ `POST /add-payout-method` - Add payout method

### `/api/creator/analytics` - Creator Analytics
- ✅ `GET /performance` - Get performance metrics
- ✅ `GET /earnings` - Get earnings breakdown
- ✅ `GET /engagement-metrics` - Get engagement stats
- ✅ `GET /campaign-insights` - Get campaign insights

---

## 🏢 Business APIs

### `/api/business/profile` - Business Profile
- ✅ `GET /` - Get business profile
- ✅ `PATCH /edit` - Edit profile
- ✅ `POST /upload-logo` - Upload logo
- ✅ `POST /upload-cover` - Upload cover image
- ✅ `GET /brand-assets` - Get brand assets

### `/api/business/campaign` - Campaign Management
- ✅ `POST /create` - Create new campaign
- ✅ `GET /:id` - Get campaign details
- ✅ `PATCH /:id` - Update campaign
- ✅ `DELETE /:id` - Delete campaign
- ✅ `GET /my-campaigns` - Get all campaigns

### `/api/business/campaign-management` - Campaign Operations
- ✅ `GET /applicants/:campaignId` - Get applicants
- ✅ `GET /invited/:campaignId` - Get invited creators
- ✅ `GET /applied/:campaignId` - Get applied creators
- ✅ `POST /invite-creator` - Invite creator
- ✅ `POST /accept-creator` - Accept creator application
- ✅ `POST /reject-creator` - Reject creator
- ✅ `POST /remove-creator` - Remove creator from campaign

### `/api/business/contracts` - Contract Management
- ✅ `POST /generate` - Generate contract
- ✅ `GET /:id` - Get contract details
- ✅ `POST /sign` - Sign contract
- ✅ `POST /terminate` - Terminate contract
- ✅ `GET /templates` - Get contract templates

### `/api/business/payments` - Business Payments
- ✅ `POST /escrow-deposit` - Deposit to escrow
- ✅ `POST /release-payment` - Release payment to creator
- ✅ `POST /refund` - Request refund
- ✅ `GET /payment-status/:contractId` - Get payment status
- ✅ `GET /invoices` - Get invoices

### `/api/business/discover` - Discover Creators
- ✅ `GET /creators` - Search/browse creators
- ✅ `GET /creator/:id` - Get creator profile
- ✅ `POST /save-creator` - Save creator
- ✅ `POST /invite-creator` - Invite creator
- ✅ `GET /filters` - Get search filters

### `/api/business/analytics` - Business Analytics
- ✅ `GET /campaign-performance` - Campaign performance
- ✅ `GET /spend-summary` - Spending summary
- ✅ `GET /roi` - Return on investment
- ✅ `GET /creator-performance` - Creator performance

---

## 💳 Payments (Shared but Critical)

### `/api/payments` - Payment Operations
- ✅ `POST /initiate` - Initiate payment
- ✅ `POST /verify` - Verify payment
- ✅ `POST /webhook` - Payment gateway webhook
- ✅ `GET /history` - Payment history
- ✅ `GET /escrow/:id` - Get escrow details

---

## 🛡 Trust, Safety & Platform Health

### `/api/verification` - Verification
- ✅ `POST /kyc-submit` - Submit KYC documents
- ✅ `GET /kyc-status` - Get KYC status
- ✅ `POST /social-verification` - Verify social account

### `/api/moderation` - Content Moderation
- ✅ `POST /report-content` - Report content
- ✅ `POST /report-user` - Report user
- ✅ `GET /my-reports` - Get user's reports

---

## 👨‍💼 Admin APIs

### `/api/admin` - Admin Operations
- ✅ `GET /users` - Get all users
- ✅ `GET /campaigns` - Get all campaigns
- ✅ `PATCH /suspend-user` - Suspend user
- ✅ `PATCH /approve-verification` - Approve verification
- ✅ `GET /transactions` - Get all transactions
- ✅ `GET /platform-analytics` - Platform analytics

---

## Authentication

Most endpoints require authentication via JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

### Public Endpoints (No Auth Required)
- All `/api/auth/*` endpoints
- `/api/health`
- `/`

### Protected Endpoints
All other endpoints require authentication.

### Role-Based Access
- Creator-only endpoints: `/api/creator/*`
- Business-only endpoints: `/api/business/*`
- Admin-only endpoints: `/api/admin/*`
- Shared endpoints: `/api/user/*`, `/api/chat/*`, etc.

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Success message",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### Paginated Response
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5,
    "hasMore": true
  }
}
```

---

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

## Next Steps

To implement any route:

1. Create the corresponding service in `src/services/`
2. Create the repository methods in `src/repositories/`
3. Add validation rules in `src/middleware/validator.js`
4. Implement the route handler in `src/routes/`
5. Test the endpoint

---

## Notes

- ✅ = Fully implemented (route + service + repository)
- 🔲 = Pending implementation
- All routes follow RESTful conventions
- Authentication is handled via JWT middleware
- Role-based access control is enforced via RBAC middleware
- Input validation uses express-validator
- All responses follow consistent format

### Remaining 🔲 Items
- `GET/PATCH /api/settings/security` — security settings & password change
- `GET/PATCH /api/settings/preferences` — display/UI preferences
- `POST /api/creator/campaigns/reject-invite/:campaignId` — reject invitation
- `GET /api/creator/campaigns/contracts` — list creator contracts
- `GET /api/creator/campaigns/contracts/:id` — get contract detail
- `POST /api/creator/collabs/request-revision` — request content revision
