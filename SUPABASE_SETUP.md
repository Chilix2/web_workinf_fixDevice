# Supabase Setup Instructions

## 1. Database Schema Setup

1. Go to your Supabase project dashboard
2. Navigate to the SQL Editor
3. Copy and paste the entire contents of `supabase-schema.sql` into the editor
4. Execute the SQL to create all tables, functions, triggers, and policies

## 2. Authentication Settings

### Disable Email Confirmation (for development)
1. Go to Authentication → Settings → Email
2. **Uncheck** "Enable email confirmations"
3. Click "Save"

### Adjust Rate Limits (if needed)
1. Go to Authentication → Settings → Security
2. Increase the following limits if you're hitting rate limits during development:
   - **Sign-up rate limit**: 30 per hour (default is 3)
   - **Sign-in rate limit**: 60 per hour (default is 30)
3. Click "Save"

### Enable Social Login (Optional)
1. Go to Authentication → Settings → External OAuth Providers
2. Enable Google and/or Apple providers
3. Add your OAuth credentials

## 3. Storage Setup

The schema will automatically create an `avatars` bucket with the correct policies.

## 4. Test User Creation (for development)

Since we disabled email confirmation, you can create test users directly:

1. Go to Authentication → Users
2. Click "Add User"
3. Enter email and password
4. Click "Create User"

Alternatively, use the signup flow in the app - it should work without email verification.

## 5. Environment Variables

Make sure your `.env` file contains:
```
EXPO_PUBLIC_SUPABASE_URL=https://mcfijskttowhxbilxjxj.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## 6. Troubleshooting

### 429 Rate Limit Errors
- Increase rate limits in Authentication → Settings → Security
- Wait a few minutes between attempts
- Use the debug buttons in the auth screens to check state

### 400 Bad Request on Sign In
- Make sure you have a test user created in the dashboard
- Check that the email and password are correct
- Use the debug buttons to check auth state

### Profile Creation Issues
- Make sure the `handle_new_user()` trigger is created
- Check that RLS policies allow profile creation
- Use the debug buttons to check database access

## 7. Production Considerations

Before deploying to production:
1. **Re-enable email confirmation**
2. **Reset rate limits to secure defaults**
3. **Remove debug buttons from auth screens**
4. **Set up proper OAuth credentials**
5. **Configure custom email templates**
6. **Set up proper domain verification**

