/**
 * Login security utilities for handling failed attempts and account lockouts
 */

interface LoginAttempt {
  email: string;
  timestamp: number;
  attempts: number;
  lockedUntil?: number;
}

const LOGIN_ATTEMPTS_KEY = 'login_attempts';
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes
const ATTEMPT_WINDOW = 60 * 60 * 1000; // 1 hour window

/**
 * Get stored login attempts from AsyncStorage
 */
async function getStoredAttempts(): Promise<Record<string, LoginAttempt>> {
  try {
    const AsyncStorage = await import('@react-native-async-storage/async-storage');
    const stored = await AsyncStorage.default.getItem(LOGIN_ATTEMPTS_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch (error) {
    console.error('Error getting stored attempts:', error);
    return {};
  }
}

/**
 * Save login attempts to AsyncStorage
 */
async function saveAttempts(attempts: Record<string, LoginAttempt>): Promise<void> {
  try {
    const AsyncStorage = await import('@react-native-async-storage/async-storage');
    await AsyncStorage.default.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(attempts));
  } catch (error) {
    console.error('Error saving attempts:', error);
  }
}

/**
 * Check if an email is currently locked out
 */
export async function isAccountLocked(email: string): Promise<{ locked: boolean; remainingTime?: number }> {
  const attempts = await getStoredAttempts();
  const emailAttempts = attempts[email.toLowerCase()];
  
  if (!emailAttempts) {
    return { locked: false };
  }
  
  const now = Date.now();
  
  // Check if lockout has expired
  if (emailAttempts.lockedUntil && now > emailAttempts.lockedUntil) {
    // Clear the lockout
    delete attempts[email.toLowerCase()];
    await saveAttempts(attempts);
    return { locked: false };
  }
  
  // Check if account is currently locked
  if (emailAttempts.lockedUntil && now < emailAttempts.lockedUntil) {
    const remainingTime = Math.ceil((emailAttempts.lockedUntil - now) / 1000 / 60); // minutes
    return { locked: true, remainingTime };
  }
  
  return { locked: false };
}

/**
 * Record a failed login attempt
 */
export async function recordFailedAttempt(email: string): Promise<{ locked: boolean; attempts: number; remainingTime?: number }> {
  const attempts = await getStoredAttempts();
  const now = Date.now();
  const emailKey = email.toLowerCase();
  
  let emailAttempts = attempts[emailKey];
  
  if (!emailAttempts) {
    // First failed attempt
    emailAttempts = {
      email: emailKey,
      timestamp: now,
      attempts: 1,
    };
  } else {
    // Check if we're within the attempt window
    if (now - emailAttempts.timestamp > ATTEMPT_WINDOW) {
      // Reset attempts if outside window
      emailAttempts = {
        email: emailKey,
        timestamp: now,
        attempts: 1,
      };
    } else {
      // Increment attempts
      emailAttempts.attempts += 1;
      emailAttempts.timestamp = now;
    }
  }
  
  // Check if we should lock the account
  if (emailAttempts.attempts >= MAX_ATTEMPTS) {
    emailAttempts.lockedUntil = now + LOCKOUT_DURATION;
    attempts[emailKey] = emailAttempts;
    await saveAttempts(attempts);
    
    const remainingTime = Math.ceil(LOCKOUT_DURATION / 1000 / 60); // minutes
    return { locked: true, attempts: emailAttempts.attempts, remainingTime };
  }
  
  attempts[emailKey] = emailAttempts;
  await saveAttempts(attempts);
  
  return { locked: false, attempts: emailAttempts.attempts };
}

/**
 * Clear failed attempts for successful login
 */
export async function clearFailedAttempts(email: string): Promise<void> {
  const attempts = await getStoredAttempts();
  const emailKey = email.toLowerCase();
  
  if (attempts[emailKey]) {
    delete attempts[emailKey];
    await saveAttempts(attempts);
  }
}

/**
 * Get remaining attempts before lockout
 */
export async function getRemainingAttempts(email: string): Promise<number> {
  const attempts = await getStoredAttempts();
  const emailAttempts = attempts[email.toLowerCase()];
  
  if (!emailAttempts) {
    return MAX_ATTEMPTS;
  }
  
  const now = Date.now();
  
  // Check if attempts are outside the window
  if (now - emailAttempts.timestamp > ATTEMPT_WINDOW) {
    return MAX_ATTEMPTS;
  }
  
  return Math.max(0, MAX_ATTEMPTS - emailAttempts.attempts);
}


