/**
 * Username validation utility for social media standards
 * Following Instagram, Twitter, TikTok conventions
 */

export interface UsernameValidationResult {
  isValid: boolean;
  error?: string;
  suggestions?: string[];
}

/**
 * Validates username according to social media standards
 */
export function validateUsername(username: string): UsernameValidationResult {
  // Remove whitespace
  const trimmed = username.trim();
  
  // Check length (3-30 characters like Instagram)
  if (trimmed.length < 3) {
    return {
      isValid: false,
      error: 'Username must be at least 3 characters long'
    };
  }
  
  if (trimmed.length > 30) {
    return {
      isValid: false,
      error: 'Username must be 30 characters or less'
    };
  }
  
  // Check allowed characters (letters, numbers, periods, underscores only)
  const allowedPattern = /^[a-zA-Z0-9._]+$/;
  if (!allowedPattern.test(trimmed)) {
    return {
      isValid: false,
      error: 'Username can only contain letters, numbers, periods, and underscores'
    };
  }
  
  // Cannot start or end with period or underscore
  if (trimmed.startsWith('.') || trimmed.startsWith('_') || 
      trimmed.endsWith('.') || trimmed.endsWith('_')) {
    return {
      isValid: false,
      error: 'Username cannot start or end with a period or underscore'
    };
  }
  
  // Cannot have consecutive periods or underscores
  if (trimmed.includes('..') || trimmed.includes('__') || 
      trimmed.includes('._') || trimmed.includes('_.')) {
    return {
      isValid: false,
      error: 'Username cannot have consecutive periods or underscores'
    };
  }
  
  // Cannot be only numbers (like Instagram)
  if (/^\d+$/.test(trimmed)) {
    return {
      isValid: false,
      error: 'Username cannot be only numbers'
    };
  }
  
  return { isValid: true };
}

/**
 * Sanitizes username input by removing invalid characters
 */
export function sanitizeUsername(input: string): string {
  return input
    .toLowerCase() // Convert to lowercase
    .replace(/\s+/g, '') // Remove all spaces
    .replace(/[^a-zA-Z0-9._]/g, '') // Remove invalid characters
    .slice(0, 30); // Limit length
}

/**
 * Generates username suggestions based on a base username
 */
export function generateUsernameSuggestions(baseUsername: string): string[] {
  const sanitized = sanitizeUsername(baseUsername);
  const suggestions: string[] = [];
  
  // If the base is too short, pad it
  const base = sanitized.length < 3 ? sanitized + 'user' : sanitized;
  
  // Generate variations
  const variations = [
    `${base}1`,
    `${base}2`,
    `${base}3`,
    `${base}_1`,
    `${base}_2`,
    `the_${base}`,
    `real_${base}`,
    `${base}_official`,
    `${base}${Math.floor(Math.random() * 99)}`,
    `${base}_${Math.floor(Math.random() * 999)}`
  ];
  
  // Filter valid suggestions
  for (const variation of variations) {
    const validation = validateUsername(variation);
    if (validation.isValid && suggestions.length < 5) {
      suggestions.push(variation);
    }
  }
  
  return suggestions;
}

/**
 * Real-time username formatter for input fields
 */
export function formatUsernameInput(input: string): string {
  return sanitizeUsername(input);
}


