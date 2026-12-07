# DeGo Platform: Master Technical Inventory

This document represents the absolute source of truth for all implemented features, APIs, and internal functions within the DeGo Platform backend.

---

## 🏗️ Core Architecture & Middleware
The platform follows a strict **Controller-Service-Repository** architecture, using **Supabase** as the primary data persistence layer and **Socket.io** for real-time signaling.

### Security & Infrastructure Middleware
- **`authenticate`**: Robust JWT validation with role extraction.
- **`requireRole/requireBusiness/requireAdmin`**: Granular RBAC (Role-Based Access Control).
- **`upload`**: Multer-based media handling with disk storage and type filtering.
- **`validate`**: Centralized request schema validation using `express-validator`.
- **`errorHandler`**: Global exception mapping with professional logging.

---

## 🔐 1. Identity & Access Management (Auth & User)

### Core Features
- **Multi-Role Registration**: Independent onboarding for Creators and Businesses.
- **Role Switching**: Dynamic role transitions (Creator ↔ Business) with profile integrity.
- **Account Verification**: Simulated KYC submission and manual Admin approval loop.
- **Security Recovery**: Full password reset flow with token-based verification.
- **Session Security**: Global token revocation and refresh token rotation.

### API Endpoints (`/api/auth`, `/api/user`)
- `POST /auth/register`: Onboard new user with role.
- `POST /auth/login`: Issue Access/Refresh tokens.
- `POST /auth/refresh-token`: Stateless session renewal.
- `POST /auth/logout`: Blacklist session.
- `POST /auth/forgot-password`: Initiation of recovery.
- `GET /user/me`: Fetch authenticated user context.
- `PATCH /user/update-basic-info`: Self-service info update with auto-re-verification.
- `DELETE /user/delete-account`: Soft-delete deletion logic.
- `POST /user/switch-role`: Contextual role transformation.
- `GET /user/account-status`: Real-time trust/safety status.

### Logic Core (`AuthService`, `UserService`)
- `register`, `login`, `sendVerificationEmail`, `resetPassword`.
- `getUserProfile`, `updateBasicInfo`, `deleteAccount`, `switchRole`.

---

## 📢 2. Marketplace & Discovery

### Core Features
- **Dynamic Campaign Feed**: Advanced filtering by niche, budget, and platform.
- **Creator Discovery**: Business-side search with verification and country filters.
- **Matching Engine**: Bidirectional recommendations based on niche compatibility.
- **Search Intelligence**: Real-time autocomplete suggestions for niches and names.
- **Creator Bookmarking**: Persistent "Save" functionality for brands to track talent.

### API Endpoints (`/api/campaigns`, `/api/search`, `/api/business/discover`)
- `GET /campaigns`: Paginated campaign discovery.
- `POST /campaigns`: Campaign creation (Business).
- `GET /search/global`: Unified cross-entity search.
- `GET /search/recommendations/creators`: Algorithmic talent matching.
- `GET /search/suggestions`: Real-time niche/name autocomplete.
- `POST /business/discover/save-creator`: talent wishlisting.
- `GET /business/discover/saved-creators`: Fetch bookmarked talent.

---

## 🤝 3. Collaboration & Contract Management

### Core Features
- **Bidirectional Applications**: Creators apply to campaigns; Businesses invite creators.
- **Formal Contracts**: Automated generation of terms based on campaign deal criteria.
- **Multi-stage Workflow**: Interactive lifecycle (Active → Submitted → Revision → Approved).
- **Asset Review**: Integrated media submission and feedback loop.

### API Endpoints (`/api/creator/deals`, `/api/business/campaigns`)
- `POST /campaigns/:id/apply`: Participation induction.
- `POST /business/campaigns/applications/:id/status`: Accept/Reject applicants.
- `GET /creator/deals/active`: Track ongoing work.
- `POST /creator/deals/:id/submit`: Content delivery.
- `POST /creator/deals/:id/approve`: Business-side completion (Triggers payment).
- `POST /creator/deals/:id/revision`: Formal change request.

---

## 💳 4. Financial Infrastructure (Payments & Escrow)

### Core Features
- **Escrow Guard**: Funds are secured at deal start and held until approval.
- **Multi-Gateway Ready**: Simulated support for Stripe and Razorpay integrations.
- **Creator Wallet**: Virtual balance tracking with pending/released earnings.
- **Transaction Ledger**: Immutable audit trail for every financial event.
- **Webhook Automation**: Real-time reacting to external payment successes/refunds.

### API Endpoints (`/api/payments`)
- `POST /payments/initiate`: Secure funding for a deal.
- `POST /payments/verify`: Confirm payment authorization.
- `POST /payments/withdraw`: Creator payout induction.
- `POST /payments/webhook`: Automated lifecycle handler.
- `GET /payments/history`: Personal financial ledger.
- `GET /payments/escrow/:id`: Transparency on held funds.

---

## 💬 5. Communication & Notifications

### Core Features
- **Contextual Threads**: Chat threads tied specifically to campaigns or deals.
- **Real-time Signaling**: Socket.io delivery of new message alerts.
- **Rich Messaging**: Support for text and file attachments.
- **Read State Tracking**: `is_read` status for message management.
- **Unified Notifications**: In-app alerts and WebPush subscription support.

### API Endpoints (`/api/chat`, `/api/notifications`)
- `GET /chat/threads`: List active conversations.
- `POST /chat/send-message`: Instant delivery logic.
- `PATCH /chat/mark-read`: UI synchronization for read status.
- `GET /notifications`: Paginated alert history.
- `PATCH /notifications/mark-read`: Target alert clearance.
- `POST /notifications/subscribe-push`: Store push subscription tokens.

---

## 🛡️ 6. Trust, Safety & Administration

### Core Features
- **Reporting System**: Integrated content/user flagging logic.
- **KYC Handling**: Document upload and verification status tracking.
- **Social Account Linking**: Simulated platform-level API verification.
- **Admin Dashboard**: Comprehensive stats and moderation controls.

### API Endpoints (`/api/verification`, `/api/moderation`, `/api/admin`)
- `POST /verification/kyc-submit`: Identity verification.
- `POST /moderation/report-user`: reporting engine.
- `GET /admin/reports`: Centralized helpdesk view.
- `POST /admin/resolve-report`: user suspension/action logic.
- `GET /admin/platform-stats`: High-level business metrics.

---

## 📈 7. Analytics & Reporting

### Core Features
- **ROI Tracking**: Automatic calculation of campaign effectiveness for businesses.
- **Earnings Breakdown**: Monthly, period-based, and total earnings for creators.
- **Platform Health**: Aggregated data on total users, deals, and volume.

### API Endpoints (`/api/creator/profile/analytics`, `/api/business/profile/analytics`)
- `GET /creator/profile/earnings`: Detailed income breakdowns.
- `GET /business/profile/stats`: Spend and ROI summaries.
- `GET /business/campaigns/:id/performance`: Granular campaign metrics.

---

## 🗃️ 8. Database Inventory (Key Entities)

- `users`: Universal identity.
- `creator_profiles` / `business_profiles`: Domain-specific extensions.
- `campaigns`: Service offerings.
- `collaborations`: Active deal state.
- `chat_messages`: Communication history.
- `escrows` / `transactions`: Financial heartbeat.
- `saved_creators` / `saved_campaigns`: Talent/opportunity wishlists.
- `support_tickets`: Helpdesk infrastructure.
- `reports`: Safety records.
