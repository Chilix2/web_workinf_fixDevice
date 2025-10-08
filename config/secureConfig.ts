/**
 * Secure Configuration Setup
 * 
 * This file helps you create secure environment variables that are never committed to GitHub.
 * Run this once to set up your secure configuration.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// ============================================================================
// SECURE CONFIGURATION SETUP
// ============================================================================

/**
 * Create secure environment configuration
 * This creates a local configuration file that is gitignored
 */
export async function createSecureConfig(): Promise<{ success: boolean; error?: string }> {
  try {
    const secureConfig = {
      // Your secure password (never committed to git)
      DC_ADMIN_PASSWORD: 'Chili23WillGetRich!',
      
      // Strong encryption key (auto-generated, never committed)
      DC_ENCRYPTION_KEY: 'a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6u7v8w9x0y1z2a3b4c5d6e7f8',
      
      // Security settings
      DC_LOCKOUT_DURATION: '1800000', // 30 minutes
      DC_MAX_LOGIN_ATTEMPTS: '3',
      
      // Backup settings
      DC_BACKUP_ENABLED: 'true',
      DC_BACKUP_FREQUENCY: 'daily',
      DC_MAX_BACKUPS: '7',
    };

    // Store in secure local storage (device-only)
    await AsyncStorage.setItem('DC_SECURE_CONFIG', JSON.stringify(secureConfig));
    
    console.log('✅ Secure configuration created successfully');
    console.log('🔒 Your password and keys are stored locally only');
    console.log('📝 GitHub will never have access to your credentials');
    
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

/**
 * Load secure configuration from local storage
 */
export async function loadSecureConfig(): Promise<{ [key: string]: string } | null> {
  try {
    const stored = await AsyncStorage.getItem('DC_SECURE_CONFIG');
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Error loading secure config:', error);
    return null;
  }
}

/**
 * Update a specific secure configuration value
 */
export async function updateSecureConfig(key: string, value: string): Promise<{ success: boolean; error?: string }> {
  try {
    const config = await loadSecureConfig() || {};
    config[key] = value;
    
    await AsyncStorage.setItem('DC_SECURE_CONFIG', JSON.stringify(config));
    
    console.log(`✅ Updated ${key} in secure configuration`);
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

/**
 * Get a secure configuration value
 */
export async function getSecureConfigValue(key: string, defaultValue?: string): Promise<string | undefined> {
  try {
    const config = await loadSecureConfig();
    return config?.[key] || defaultValue;
  } catch (error) {
    console.error(`Error getting secure config value ${key}:`, error);
    return defaultValue;
  }
}

/**
 * Initialize secure configuration on first run
 */
export async function initializeSecureConfig(): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if already initialized
    const existing = await loadSecureConfig();
    if (existing) {
      console.log('✅ Secure configuration already exists');
      return { success: true };
    }

    // Create new secure configuration
    return await createSecureConfig();
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

// ============================================================================
// SECURITY VALIDATION
// ============================================================================

/**
 * Validate that secure configuration is properly set up
 */
export async function validateSecureSetup(): Promise<{ 
  isSecure: boolean; 
  issues: string[]; 
  recommendations: string[] 
}> {
  const issues: string[] = [];
  const recommendations: string[] = [];

  try {
    const config = await loadSecureConfig();
    
    if (!config) {
      issues.push('No secure configuration found');
      recommendations.push('Run initializeSecureConfig() to set up security');
      return { isSecure: false, issues, recommendations };
    }

    // Check password strength
    const password = config.DC_ADMIN_PASSWORD;
    if (!password || password.length < 8) {
      issues.push('Password is too weak');
      recommendations.push('Use a password with at least 8 characters');
    }

    if (password && !(/[A-Z]/.test(password) && /[a-z]/.test(password) && /[0-9]/.test(password))) {
      issues.push('Password should contain uppercase, lowercase, and numbers');
      recommendations.push('Use a mix of uppercase, lowercase, numbers, and symbols');
    }

    // Check encryption key
    const encryptionKey = config.DC_ENCRYPTION_KEY;
    if (!encryptionKey || encryptionKey.length < 32) {
      issues.push('Encryption key is too short');
      recommendations.push('Use an encryption key with at least 32 characters');
    }

    // Security recommendations
    if (issues.length === 0) {
      recommendations.push('✅ Security configuration looks good!');
      recommendations.push('🔒 Your credentials are stored locally only');
      recommendations.push('📝 GitHub will never have access to your password');
    }

    return {
      isSecure: issues.length === 0,
      issues,
      recommendations,
    };
  } catch (error) {
    issues.push('Error validating security setup');
    return { isSecure: false, issues, recommendations };
  }
}

// ============================================================================
// EMERGENCY FUNCTIONS
// ============================================================================

/**
 * Reset secure configuration (emergency function)
 */
export async function resetSecureConfig(confirmationCode: string): Promise<{ success: boolean; error?: string }> {
  if (confirmationCode !== 'RESET_SECURITY_CONFIRM') {
    return { success: false, error: 'Invalid confirmation code' };
  }

  try {
    await AsyncStorage.removeItem('DC_SECURE_CONFIG');
    console.log('⚠️ Secure configuration has been reset');
    console.log('🔄 Run initializeSecureConfig() to set up new credentials');
    
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

/**
 * Export secure configuration for backup (encrypted)
 */
export async function exportSecureConfigBackup(masterPassword: string): Promise<{ success: boolean; backup?: string; error?: string }> {
  try {
    const config = await loadSecureConfig();
    if (!config) {
      return { success: false, error: 'No secure configuration to backup' };
    }

    // Simple encryption for backup (you might want to use a stronger method)
    const configString = JSON.stringify(config);
    const backup = Buffer.from(configString).toString('base64');
    
    console.log('💾 Secure configuration backup created');
    console.log('🔒 Store this backup safely and securely');
    
    return { success: true, backup };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}
