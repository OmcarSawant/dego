# DEGO Backend Platform

A two-sided marketplace platform connecting Influencers and Business Owners for sponsorship collaborations.

## 🚀 Features

- **Authentication**: JWT-based authentication with role-based access control
- **User Roles**: Influencer and Business Owner profiles
- **Campaign Management**: Create, manage, and track campaigns
- **Real-time Chat**: WebSocket-ready messaging system
- **Escrow Payments**: Secure payment handling with state management
- **Discovery System**: Tag-based matching with ML-ready architecture
- **Analytics**: Comprehensive dashboard and performance tracking

## 🛠️ Tech Stack

- **Backend**: Express.js
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT (jsonwebtoken)
- **Real-time**: Socket.IO (structure ready)
- **Security**: Helmet, bcryptjs

## 📋 Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Supabase account and project

## 🔧 Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and add your Supabase credentials and JWT secrets.

4. **Set up database**
   - Go to your Supabase project
   - Open SQL Editor
   - Run the SQL script from `database/schema.sql`

5. **Start development server**
   ```bash
   npm run dev
   ```

   The server will start on `http://localhost:5000`

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   ├── middleware/       # Express middleware
│   ├── models/           # Database models
│   ├── repositories/     # Data access layer
│   ├── services/         # Business logic layer
│   ├── routes/           # API routes
│   ├── utils/            # Utility functions
│   └── app.js            # Express app setup
├── database/
│   ├── schema.sql        # Database schema
│   └── migrations/       # Migration files
├── .env.example          # Environment variables template
├── package.json
└── server.js             # Entry point
```

## 🔐 Environment Variables

See `.env.example` for all required environment variables.

Key variables:
- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_ANON_KEY`: Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key (for admin operations)
- `JWT_SECRET`: Secret key for JWT tokens
- `JWT_REFRESH_SECRET`: Secret key for refresh tokens

## 📚 API Documentation

### Core APIs
- `/api/auth` - Authentication endpoints
- `/api/user` - User management
- `/api/settings` - User settings
- `/api/notifications` - Notifications
- `/api/chat` - Messaging
- `/api/search` - Global search

### Creator (Influencer) APIs
- `/api/creator/profile` - Creator profile management
- `/api/creator/feed` - Personalized campaign feed
- `/api/creator/campaigns` - Campaign applications
- `/api/creator/collabs` - Active collaborations
- `/api/creator/wallet` - Earnings and withdrawals
- `/api/creator/analytics` - Performance metrics

### Business APIs
- `/api/business/profile` - Business profile management
- `/api/business/campaign` - Campaign CRUD
- `/api/business/campaign-management` - Manage applicants/invites
- `/api/business/contracts` - Contract management
- `/api/business/payments` - Payment operations
- `/api/business/discover` - Discover creators
- `/api/business/analytics` - Campaign analytics

### Platform APIs
- `/api/payments` - Payment processing
- `/api/verification` - KYC and verification
- `/api/moderation` - Content moderation
- `/api/admin` - Admin operations

## 🏗️ Architecture

### Service Layer Pattern
- **Services**: Business logic and orchestration
- **Repositories**: Database access and queries
- **Models**: Entity definitions and validation
- **Middleware**: Authentication, authorization, validation

### Database Design
- UUID primary keys for scalability
- Soft delete for critical entities
- Comprehensive indexing for performance
- Audit logging for financial operations

## 🔒 Security

- JWT-based authentication
- Role-based access control (RBAC)
- Password hashing with bcryptjs
- Helmet for security headers
- Input validation with express-validator
- Rate limiting ready

## 🚧 Development

### Running in development mode
```bash
npm run dev
```

### Linting
```bash
npm run lint
npm run lint:fix
```

## 📝 Notes

- APIs are implemented with route structure
- Payment gateway integration is prepared but not connected
- Social media API integration is structured but not implemented
- WebSocket chat infrastructure is ready but not activated
- ML-based recommendation system can replace tag-based matching

## 🤝 Contributing

This is a private project. For questions or issues, contact the development team.

## 📄 License

ISC
