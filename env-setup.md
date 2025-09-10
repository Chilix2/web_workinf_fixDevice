# Environment Setup

## 1. Create a `.env` file in your project root:

```bash
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 2. Example values:
```bash
EXPO_PUBLIC_SUPABASE_URL=https://xyzcompany.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
```

## 3. Steps to get these values:
1. Go to https://supabase.com
2. Create a new project (choose a region close to you)
3. Wait for the project to be ready (2-3 minutes)
4. Go to Settings > API
5. Copy the **Project URL** and **anon/public key**
6. Paste them into your `.env` file

## 4. Set up the database:
1. Go to the SQL Editor in your Supabase dashboard
2. Copy and paste the entire contents of `supabase-schema.sql`
3. Click "Run" to execute the schema
4. Verify the `profiles` table was created in the Table Editor

## 5. Test the connection:
1. Start your Expo app: `npm run dev`
2. Navigate to the "Test Auth" tab
3. Enter your email and click "Send Magic Link"
4. Check your email and click the verification link
5. You should see "✅ Signed in successfully!"

## 6. Deep Link Setup (for OAuth later):
Your app is configured with the scheme `designersdesign://`
- For magic links: They'll work in the same browser/device
- For OAuth: Use `designersdesign://auth-callback` as redirect URL

## Troubleshooting:
- **"Invalid API key"**: Check your SUPABASE_ANON_KEY is correct
- **"Network error"**: Check your SUPABASE_URL is correct
- **"Table doesn't exist"**: Make sure you ran the SQL schema
- **Magic link not working**: Check spam folder, try a different email
