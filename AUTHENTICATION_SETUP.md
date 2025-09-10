# Authentication & Onboarding Flow - Current Implementation

## Overview
Our authentication system uses **Expo Router** with screen-based navigation, following modern React Native patterns. This differs from component-based approaches but provides better navigation control and user experience.

## ✅ Authentication Flow

### **1. App Launch**
- **Splash Screen** (`app/index.tsx`): Beautiful branded landing page
- **User chooses**: Create Account, Log In, or Social Login
- **Session Check**: `useAuth` hook manages authentication state

### **2. Sign Up Process (Email OTP)**
1. **Splash Screen** → User clicks "Create Account"
2. **Sign Up Screen** (`app/(auth)/simple-signup.tsx`):
   - User enters email address
   - Calls `signUpWithOtp(email)` from `lib/auth.ts`
   - Supabase sends 6-digit OTP code via email
3. **OTP Verification Screen** (`app/(auth)/verify-otp.tsx`):
   - User inputs 6-digit verification code
   - Calls `verifyOtp(email, code)` from `lib/auth.ts`
   - On success: User is authenticated and session created
4. **Onboarding Flow**: User proceeds to profile setup

### **3. Sign In Process (Email/Password)**
1. **Splash Screen** → User clicks "Log In" or "Sign in with Email"
2. **Sign In Screen** (`app/(auth)/simple-signin.tsx`):
   - User enters email and password
   - Calls `signInWithPassword(email, password)` from `lib/auth.ts`
   - Supabase authenticates credentials
3. **Redirect Logic**:
   - If onboarding incomplete → Onboarding flow
   - If onboarding complete → Main app (`/(tabs)/home`)

### **4. Session Management**
- **Auth Hook** (`hooks/useAuth.ts`): Manages authentication state and redirects
- **Session Storage**: Uses `AsyncStorage` for persistence
- **State Listener**: `onAuthStateChange` monitors authentication status
- **Store Integration**: `useOnboardingStore` maintains user data

## ✅ Onboarding Flow

### **5. Onboarding Process**
After successful authentication, users complete their profile setup:

1. **Welcome Screen** (`app/(onboarding)/welcome-simple.tsx`):
   - Introduction and getting started
2. **Personal Info** (`app/(onboarding)/personal-info-simple.tsx`):
   - Full name, username, phone number
   - Username availability checking
3. **Password Creation** (`app/(onboarding)/password-creation.tsx`):
   - Set secure password (for OTP users)
   - Password strength validation
4. **Size Preferences** (`app/(onboarding)/size-preferences-simple.tsx`):
   - Gender selection and clothing sizes
   - Mandatory fields validation
5. **Profile Setup** (`app/(onboarding)/profile-setup.tsx`):
   - Profile picture upload
   - Outfit style selection
   - Final profile review

### **6. Completion & Redirect**
- Profile marked as `onboarding_completed: true`
- User redirected to main app (`/(tabs)/home`)
- Session persisted for future visits

## 📁 Current File Structure

```
app/
  ├── index.tsx                    # Splash screen with branding
  ├── (auth)/
  │   ├── _layout.tsx             # Auth stack navigator
  │   ├── simple-signin.tsx       # Email/password sign in
  │   ├── simple-signup.tsx       # Email signup (sends OTP)
  │   └── verify-otp.tsx          # 6-digit OTP verification
  └── (onboarding)/
      ├── _layout.tsx             # Onboarding stack navigator
      ├── welcome-simple.tsx      # Welcome & intro
      ├── personal-info-simple.tsx # Name, username, phone
      ├── password-creation.tsx   # Password setup
      ├── size-preferences-simple.tsx # Clothing sizes
      └── profile-setup.tsx       # Picture & style

lib/
  ├── auth.ts                     # Core auth functions
  ├── supabase.ts                # Supabase client
  └── store.ts                   # Onboarding state

hooks/
  └── useAuth.ts                 # Authentication hook

utils/
  ├── rateLimitHandler.ts        # Rate limiting
  ├── authDebugger.ts           # Debug tools
  ├── screenUtils.ts            # Responsive sizing
  └── logger.ts                 # Comprehensive logging
```

## 🔧 Key Functions

### **Authentication (`lib/auth.ts`)**
- `signUpWithOtp(email)` - Send 6-digit OTP for signup
- `verifyOtp(email, code)` - Verify OTP and create session
- `signInWithPassword(email, password)` - Email/password signin
- `updateUserProfile(userId, data)` - Update user profile
- `signOut()` - Clear session and redirect

### **Session Management (`hooks/useAuth.ts`)**
- Monitors authentication state
- Handles automatic redirects
- Manages onboarding completion status

## 🔄 User Journey Summary

1. **Launch** → Splash screen with options
2. **Sign Up** → Email → OTP verification → Onboarding
3. **Sign In** → Email/password → Check onboarding status
4. **Onboarding** → Personal info → Password → Sizes → Profile
5. **Complete** → Main app with full functionality

This implementation provides a smooth, branded experience with proper error handling, rate limiting, and responsive design optimized for iPhone devices.