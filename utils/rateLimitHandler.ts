interface RateLimitState {
  attempts: number;
  lastAttempt: number;
  blockedUntil?: number;
}

const rateLimitStore: { [key: string]: RateLimitState } = {};

// Rate limiting configuration
const MAX_ATTEMPTS = 3;
const BLOCK_DURATION = 60000; // 1 minute
const ATTEMPT_WINDOW = 60000; // 1 minute window

/**
 * Check if an action is rate limited
 * @param action - The action identifier (e.g., 'signup', 'signin')
 * @returns true if rate limited, false if allowed
 */
export function isRateLimited(action: string): boolean {
  const now = Date.now();
  const state = rateLimitStore[action];

  if (!state) {
    rateLimitStore[action] = {
      attempts: 0,
      lastAttempt: 0,
    };
    return false;
  }

  // Check if we're in a blocked period
  if (state.blockedUntil && now < state.blockedUntil) {
    return true;
  }

  // Reset if the window has passed
  if (now - state.lastAttempt > ATTEMPT_WINDOW) {
    state.attempts = 0;
    state.blockedUntil = undefined;
  }

  return state.attempts >= MAX_ATTEMPTS;
}

/**
 * Record an attempt for rate limiting
 * @param action - The action identifier
 * @param success - Whether the attempt was successful
 */
export function recordAttempt(action: string, success: boolean): void {
  const now = Date.now();
  const state = rateLimitStore[action] || {
    attempts: 0,
    lastAttempt: 0,
  };

  if (success) {
    // Reset on success
    state.attempts = 0;
    state.blockedUntil = undefined;
  } else {
    state.attempts += 1;
    if (state.attempts >= MAX_ATTEMPTS) {
      state.blockedUntil = now + BLOCK_DURATION;
    }
  }

  state.lastAttempt = now;
  rateLimitStore[action] = state;
}

/**
 * Get the remaining time until the rate limit is lifted
 * @param action - The action identifier
 * @returns remaining time in seconds, or 0 if not rate limited
 */
export function getRemainingTime(action: string): number {
  const state = rateLimitStore[action];
  if (!state?.blockedUntil) return 0;

  const remaining = Math.max(0, state.blockedUntil - Date.now());
  return Math.ceil(remaining / 1000);
}

/**
 * Clear rate limit for an action (useful for testing)
 * @param action - The action identifier
 */
export function clearRateLimit(action: string): void {
  delete rateLimitStore[action];
}