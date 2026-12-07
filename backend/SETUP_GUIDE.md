# DEGO Backend - Setup Guide

## Prerequisites

Before you begin, ensure you have:

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Supabase Account** (free tier works)

---

## Step 1: Supabase Setup

### 1.1 Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Sign up or log in
3. Click "New Project"
4. Fill in project details:
   - **Name**: DEGO
   - **Database Password**: (save this securely)
   - **Region**: Choose closest to you
5. Wait for project to be created (~2 minutes)

### 1.2 Get Supabase Credentials

Once your project is ready:

1. Go to **Settings** → **API**
2. Copy the following:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)
   - **service_role key** (starts with `eyJ...`) - Keep this secret!

### 1.3 Run Database Schema

1. In your Supabase project, go to **SQL Editor**
2. Click **New Query**
3. Copy the entire contents of `backend/database/schema.sql`
4. Paste into the SQL Editor
5. Click **Run** (or press Ctrl/Cmd + Enter)
6. Wait for execution to complete
7. Verify tables were created:
   - Go to **Table Editor**
   - You should see 40+ tables

---

## Step 2: Backend Setup

### 2.1 Install Dependencies

```bash
cd backend
npm install
```

This will install all required packages including:
- Express.js
- Supabase client
- JWT libraries
- Security middleware
- And more...

### 2.2 Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` in your text editor

3. Update the following variables:

   ```env
   # Environment
   NODE_ENV=development

   # Server
   PORT=5000

   # Supabase Configuration (REQUIRED)
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

   # JWT Configuration (REQUIRED - Generate random strings)
   JWT_SECRET=your_super_secret_jwt_key_min_32_chars
   JWT_REFRESH_SECRET=your_super_secret_refresh_key_min_32_chars
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d

   # CORS (Update if frontend runs on different port)
   CORS_ORIGIN=http://localhost:3000

   # Other settings can remain as default for now
   ```

4. **Generate JWT Secrets**:
   
   You can generate secure random strings using Node.js:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   
   Run this twice to get two different secrets for `JWT_SECRET` and `JWT_REFRESH_SECRET`.

### 2.3 Verify Setup

Check that all files are in place:

```bash
# Should show the backend directory structure
ls -la
```

Expected structure:
```
backend/
├── database/
│   └── schema.sql
├── src/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── app.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

---

## Step 3: Run the Server

### 3.1 Development Mode

Start the server with auto-reload:

```bash
npm run dev
```

You should see:
```
✅ Server is running on port 5000
📍 Environment: development
🌐 API URL: http://localhost:5000/api
💚 Health check: http://localhost:5000/api/health
```

### 3.2 Production Mode

For production:

```bash
npm start
```

---

## Step 4: Test the API

### 4.1 Health Check

Open your browser or use curl:

```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "DEGO API is running",
  "timestamp": "2024-02-12T07:46:23.000Z"
}
```

### 4.2 Test Registration

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234",
    "role": "influencer"
  }'
```

Expected response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": { ... },
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

### 4.3 Test Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test1234"
  }'
```

---

## Step 5: Verify Database

### 5.1 Check User Created

1. Go to Supabase **Table Editor**
2. Open the `users` table
3. You should see your test user

### 5.2 Check Refresh Token

1. Open the `refresh_tokens` table
2. You should see a token for your user

---

## Troubleshooting

### Error: "SUPABASE_URL is required"

- Make sure you created the `.env` file
- Verify the environment variables are set correctly
- Restart the server after changing `.env`

### Error: "Cannot find module"

```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Error: Database connection failed

- Verify your Supabase credentials in `.env`
- Check that your Supabase project is active
- Ensure you ran the schema.sql file

### Error: "Invalid or expired token"

- JWT secrets must be at least 32 characters
- Make sure `JWT_SECRET` and `JWT_REFRESH_SECRET` are different
- Regenerate secrets if needed

### Port already in use

```bash
# Change PORT in .env to a different number
PORT=5001
```

---

## Next Steps

1. **Implement remaining API routes** - See `API_ROUTES.md`
2. **Add email service** - For verification and password reset
3. **Integrate payment gateway** - Stripe or Razorpay
4. **Add file upload** - For avatars, logos, content
5. **Implement WebSocket** - For real-time chat
6. **Add rate limiting** - Protect against abuse
7. **Set up monitoring** - Error tracking and logging

---

## Development Tips

### Auto-reload on changes

The `npm run dev` command uses nodemon, which automatically restarts the server when you make changes to files.

### Viewing logs

All logs are output to console in JSON format. In production, you might want to:
- Use a logging service (e.g., Logtail, Papertrail)
- Write logs to files
- Send errors to Sentry

### Database migrations

When you need to modify the database schema:
1. Create a new SQL file in `database/migrations/`
2. Run it in Supabase SQL Editor
3. Document the changes

### Testing endpoints

Use tools like:
- **Postman** - GUI for API testing
- **Thunder Client** - VS Code extension
- **curl** - Command line
- **Insomnia** - Alternative to Postman

---

## Security Checklist

Before deploying to production:

- [ ] Change all default secrets
- [ ] Use strong JWT secrets (32+ characters)
- [ ] Enable HTTPS
- [ ] Set up rate limiting
- [ ] Configure CORS properly
- [ ] Enable Supabase Row Level Security (RLS)
- [ ] Add input sanitization
- [ ] Set up error monitoring
- [ ] Configure backup strategy
- [ ] Review and test authentication flow

---

## Support

For issues or questions:
1. Check the `README.md`
2. Review `API_ROUTES.md`
3. Check Supabase documentation
4. Review Express.js documentation

---

## License

ISC
