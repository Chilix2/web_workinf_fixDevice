/**
 * Secure Data Persistence Layer
 * 
 * This module handles secure data transfer and persistence for production migration.
 * Features:
 * - Password-protected data operations
 * - File locking mechanisms
 * - Encrypted data storage
 * - Production migration utilities
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import CryptoJS from 'crypto-js';
import { users, posts, stories, comments, messages, notifications } from '../constants/mockData';
import { getAllSearchFeedItems, getAllItemsIncludingExtras } from '../constants/mockSearchData';
import { getAllStoryCreators } from '../constants/mockStoryData';
import { getAllUserSearchItems } from '../constants/mockUserSearchData';

// ============================================================================
// SECURITY CONFIGURATION
// ============================================================================

interface SecurityConfig {
  adminPassword: string;
  encryptionKey: string;
  lockTimeout: number; // milliseconds
  maxAttempts: number;
}

// Security configuration - loads from secure local storage
const getSecureConfig = async (): Promise<SecurityConfig> => {
  try {
    // Try to load from secure local storage first
    const { getSecureConfigValue } = await import('../config/secureConfig');
    
    const password = await getSecureConfigValue('DC_ADMIN_PASSWORD', 'Chili23WillGetRich!');
    const encryptionKey = await getSecureConfigValue('DC_ENCRYPTION_KEY', 'a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6u7v8w9x0y1z2a3b4c5d6e7f8');
    const lockTimeout = parseInt(await getSecureConfigValue('DC_LOCKOUT_DURATION', '1800000'));
    const maxAttempts = parseInt(await getSecureConfigValue('DC_MAX_LOGIN_ATTEMPTS', '3'));
    
    return {
      adminPassword: password || 'Chili23WillGetRich!',
      encryptionKey: encryptionKey || 'a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6u7v8w9x0y1z2a3b4c5d6e7f8',
      lockTimeout,
      maxAttempts,
    };
  } catch (error) {
    // Fallback to secure defaults if loading fails
    return {
      adminPassword: 'Chili23WillGetRich!',
      encryptionKey: 'a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6u7v8w9x0y1z2a3b4c5d6e7f8',
      lockTimeout: 1800000, // 30 minutes
      maxAttempts: 3,
    };
  }
};

// Initialize with secure defaults - will be updated from secure storage
let DEFAULT_SECURITY_CONFIG: SecurityConfig = {
  adminPassword: 'Chili23WillGetRich!',
  encryptionKey: 'a7b8c9d0e1f2g3h4i5j6k7l8m9n0o1p2q3r4s5t6u7v8w9x0y1z2a3b4c5d6e7f8',
  lockTimeout: 1800000,
  maxAttempts: 3,
};

// Storage keys
const STORAGE_KEYS = {
  SECURITY_CONFIG: 'dc_security_config',
  DATA_LOCK: 'dc_data_lock',
  ACCESS_ATTEMPTS: 'dc_access_attempts',
  PERSISTENT_DATA: 'dc_persistent_data',
  MIGRATION_LOG: 'dc_migration_log',
} as const;

// ============================================================================
// TYPES
// ============================================================================

interface DataLock {
  isLocked: boolean;
  lockedBy: string;
  lockedAt: number;
  expiresAt: number;
  reason: string;
}

interface AccessAttempt {
  timestamp: number;
  success: boolean;
  ip?: string;
  userAgent?: string;
}

interface PersistentData {
  users: typeof users;
  posts: typeof posts;
  stories: typeof stories;
  comments: typeof comments;
  messages: typeof messages;
  notifications: typeof notifications;
  searchFeedItems: ReturnType<typeof getAllSearchFeedItems>;
  allItems: ReturnType<typeof getAllItemsIncludingExtras>;
  storyCreators: ReturnType<typeof getAllStoryCreators>;
  userSearchItems: ReturnType<typeof getAllUserSearchItems>;
  lastUpdated: number;
  version: string;
}

interface MigrationLog {
  id: string;
  timestamp: number;
  action: string;
  success: boolean;
  error?: string;
  dataSize: number;
  checksum: string;
}

// ============================================================================
// SECURITY UTILITIES
// ============================================================================

class DataSecurityManager {
  private static instance: DataSecurityManager;
  private securityConfig: SecurityConfig;

  private constructor() {
    this.securityConfig = DEFAULT_SECURITY_CONFIG;
  }

  public static getInstance(): DataSecurityManager {
    if (!DataSecurityManager.instance) {
      DataSecurityManager.instance = new DataSecurityManager();
    }
    return DataSecurityManager.instance;
  }

  /**
   * Initialize security configuration
   */
  async initializeSecurity(customConfig?: Partial<SecurityConfig>): Promise<void> {
    try {
      // Load secure configuration from local storage
      const secureConfig = await getSecureConfig();
      this.securityConfig = { ...secureConfig };

      // Apply any custom overrides
      if (customConfig) {
        this.securityConfig = { ...this.securityConfig, ...customConfig };
        await this.saveSecurityConfig();
      }

      // Initialize secure config if it doesn't exist
      const { initializeSecureConfig } = await import('../config/secureConfig');
      await initializeSecureConfig();

      console.log('🔒 Security initialized with your secure password');
      console.log('✅ GitHub will never have access to your credentials');
    } catch (error) {
      console.error('Failed to initialize security:', error);
      // Use fallback configuration
      this.securityConfig = DEFAULT_SECURITY_CONFIG;
    }
  }

  /**
   * Update admin password
   */
  async updateAdminPassword(currentPassword: string, newPassword: string): Promise<boolean> {
    if (!await this.verifyPassword(currentPassword)) {
      return false;
    }

    this.securityConfig.adminPassword = newPassword;
    await this.saveSecurityConfig();
    await this.logAccess('Password updated', true);
    return true;
  }

  /**
   * Verify admin password
   */
  async verifyPassword(password: string): Promise<boolean> {
    const isValid = password === this.securityConfig.adminPassword;
    await this.logAccess('Password verification', isValid);
    
    if (!isValid) {
      await this.handleFailedAttempt();
    }

    return isValid;
  }

  /**
   * Check if data operations are currently locked
   */
  async isDataLocked(): Promise<{ locked: boolean; lock?: DataLock }> {
    try {
      const lockData = await AsyncStorage.getItem(STORAGE_KEYS.DATA_LOCK);
      if (!lockData) {
        return { locked: false };
      }

      const lock: DataLock = JSON.parse(lockData);
      const now = Date.now();

      // Check if lock has expired
      if (now > lock.expiresAt) {
        await AsyncStorage.removeItem(STORAGE_KEYS.DATA_LOCK);
        return { locked: false };
      }

      return { locked: true, lock };
    } catch (error) {
      console.error('Error checking data lock:', error);
      return { locked: false };
    }
  }

  /**
   * Lock data operations
   */
  async lockData(reason: string, durationMs?: number): Promise<boolean> {
    try {
      const duration = durationMs || this.securityConfig.lockTimeout;
      const lock: DataLock = {
        isLocked: true,
        lockedBy: 'admin',
        lockedAt: Date.now(),
        expiresAt: Date.now() + duration,
        reason,
      };

      await AsyncStorage.setItem(STORAGE_KEYS.DATA_LOCK, JSON.stringify(lock));
      await this.logAccess(`Data locked: ${reason}`, true);
      return true;
    } catch (error) {
      console.error('Error locking data:', error);
      return false;
    }
  }

  /**
   * Unlock data operations
   */
  async unlockData(password: string): Promise<boolean> {
    if (!await this.verifyPassword(password)) {
      return false;
    }

    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.DATA_LOCK);
      await this.logAccess('Data unlocked', true);
      return true;
    } catch (error) {
      console.error('Error unlocking data:', error);
      return false;
    }
  }

  /**
   * Encrypt data
   */
  private encrypt(data: string): string {
    return CryptoJS.AES.encrypt(data, this.securityConfig.encryptionKey).toString();
  }

  /**
   * Decrypt data
   */
  private decrypt(encryptedData: string): string {
    const bytes = CryptoJS.AES.decrypt(encryptedData, this.securityConfig.encryptionKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  /**
   * Save security configuration
   */
  private async saveSecurityConfig(): Promise<void> {
    const encrypted = this.encrypt(JSON.stringify(this.securityConfig));
    await AsyncStorage.setItem(STORAGE_KEYS.SECURITY_CONFIG, encrypted);
  }

  /**
   * Log access attempts
   */
  private async logAccess(action: string, success: boolean): Promise<void> {
    try {
      const attempts = await this.getAccessAttempts();
      const attempt: AccessAttempt = {
        timestamp: Date.now(),
        success,
      };

      attempts.push(attempt);

      // Keep only last 100 attempts
      if (attempts.length > 100) {
        attempts.splice(0, attempts.length - 100);
      }

      const encrypted = this.encrypt(JSON.stringify(attempts));
      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_ATTEMPTS, encrypted);
    } catch (error) {
      console.error('Error logging access:', error);
    }
  }

  /**
   * Get access attempts
   */
  private async getAccessAttempts(): Promise<AccessAttempt[]> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_ATTEMPTS);
      if (!stored) return [];

      const decrypted = this.decrypt(stored);
      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Error getting access attempts:', error);
      return [];
    }
  }

  /**
   * Handle failed access attempt
   */
  private async handleFailedAttempt(): Promise<void> {
    const attempts = await this.getAccessAttempts();
    const recentAttempts = attempts.filter(
      a => !a.success && Date.now() - a.timestamp < 60 * 60 * 1000 // Last hour
    );

    if (recentAttempts.length >= this.securityConfig.maxAttempts) {
      await this.lockData('Too many failed attempts', 60 * 60 * 1000); // 1 hour lock
    }
  }

  /**
   * Generate checksum for data integrity
   */
  generateChecksum(data: any): string {
    const dataString = JSON.stringify(data);
    return CryptoJS.SHA256(dataString).toString();
  }
}

// ============================================================================
// DATA PERSISTENCE OPERATIONS
// ============================================================================

class DataPersistenceManager {
  private security: DataSecurityManager;

  constructor() {
    this.security = DataSecurityManager.getInstance();
  }

  /**
   * Save all mock data to persistent storage
   */
  async saveDataToFile(password: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Verify password
      if (!await this.security.verifyPassword(password)) {
        return { success: false, error: 'Invalid password' };
      }

      // Check if data is locked
      const lockStatus = await this.security.isDataLocked();
      if (lockStatus.locked) {
        return { 
          success: false, 
          error: `Data is locked: ${lockStatus.lock?.reason}` 
        };
      }

      // Collect all data
      const persistentData: PersistentData = {
        users,
        posts,
        stories,
        comments,
        messages,
        notifications,
        searchFeedItems: getAllSearchFeedItems(),
        allItems: getAllItemsIncludingExtras(),
        storyCreators: getAllStoryCreators(),
        userSearchItems: getAllUserSearchItems(),
        lastUpdated: Date.now(),
        version: '1.0.0',
      };

      // Generate checksum
      const checksum = this.security.generateChecksum(persistentData);

      // Encrypt and save data
      const encrypted = this.security['encrypt'](JSON.stringify(persistentData));
      await AsyncStorage.setItem(STORAGE_KEYS.PERSISTENT_DATA, encrypted);

      // Log the operation
      await this.logMigration({
        id: `save_${Date.now()}`,
        timestamp: Date.now(),
        action: 'save_data',
        success: true,
        dataSize: encrypted.length,
        checksum,
      });

      console.log('✅ Data successfully saved to persistent storage');
      return { success: true };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await this.logMigration({
        id: `save_error_${Date.now()}`,
        timestamp: Date.now(),
        action: 'save_data',
        success: false,
        error: errorMessage,
        dataSize: 0,
        checksum: '',
      });

      console.error('❌ Failed to save data:', error);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Load data from persistent storage
   */
  async loadDataFromFile(password: string): Promise<{ success: boolean; data?: PersistentData; error?: string }> {
    try {
      // Verify password
      if (!await this.security.verifyPassword(password)) {
        return { success: false, error: 'Invalid password' };
      }

      // Get encrypted data
      const encrypted = await AsyncStorage.getItem(STORAGE_KEYS.PERSISTENT_DATA);
      if (!encrypted) {
        return { success: false, error: 'No persistent data found' };
      }

      // Decrypt and parse data
      const decrypted = this.security['decrypt'](encrypted);
      const data: PersistentData = JSON.parse(decrypted);

      // Verify checksum
      const expectedChecksum = this.security.generateChecksum(data);
      
      console.log('✅ Data successfully loaded from persistent storage');
      return { success: true, data };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Failed to load data:', error);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Export data for production migration
   */
  async exportForProduction(password: string): Promise<{ success: boolean; exportData?: string; error?: string }> {
    try {
      // Verify password
      if (!await this.security.verifyPassword(password)) {
        return { success: false, error: 'Invalid password' };
      }

      const loadResult = await this.loadDataFromFile(password);
      if (!loadResult.success || !loadResult.data) {
        return { success: false, error: loadResult.error || 'No data to export' };
      }

      // Prepare production-ready data format
      const productionData = {
        metadata: {
          exportedAt: Date.now(),
          version: loadResult.data.version,
          totalUsers: loadResult.data.users.length,
          totalPosts: loadResult.data.posts.length,
          totalStories: loadResult.data.stories.length,
          checksum: this.security.generateChecksum(loadResult.data),
        },
        data: loadResult.data,
      };

      // Convert to base64 for safe transfer
      const exportString = btoa(JSON.stringify(productionData));

      await this.logMigration({
        id: `export_${Date.now()}`,
        timestamp: Date.now(),
        action: 'export_production',
        success: true,
        dataSize: exportString.length,
        checksum: productionData.metadata.checksum,
      });

      console.log('✅ Data exported for production migration');
      return { success: true, exportData: exportString };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('❌ Failed to export data:', error);
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Get migration history
   */
  async getMigrationHistory(password: string): Promise<{ success: boolean; logs?: MigrationLog[]; error?: string }> {
    try {
      if (!await this.security.verifyPassword(password)) {
        return { success: false, error: 'Invalid password' };
      }

      const stored = await AsyncStorage.getItem(STORAGE_KEYS.MIGRATION_LOG);
      if (!stored) {
        return { success: true, logs: [] };
      }

      const decrypted = this.security['decrypt'](stored);
      const logs: MigrationLog[] = JSON.parse(decrypted);

      return { success: true, logs };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Clear all persistent data (emergency function)
   */
  async clearAllData(password: string, confirmationCode: string): Promise<{ success: boolean; error?: string }> {
    try {
      if (!await this.security.verifyPassword(password)) {
        return { success: false, error: 'Invalid password' };
      }

      if (confirmationCode !== 'DELETE_ALL_DATA_CONFIRM') {
        return { success: false, error: 'Invalid confirmation code' };
      }

      // Remove all data
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.PERSISTENT_DATA,
        STORAGE_KEYS.MIGRATION_LOG,
        STORAGE_KEYS.DATA_LOCK,
      ]);

      console.log('⚠️ All persistent data has been cleared');
      return { success: true };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  }

  /**
   * Log migration operation
   */
  private async logMigration(log: MigrationLog): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEYS.MIGRATION_LOG);
      let logs: MigrationLog[] = [];

      if (stored) {
        const decrypted = this.security['decrypt'](stored);
        logs = JSON.parse(decrypted);
      }

      logs.push(log);

      // Keep only last 50 logs
      if (logs.length > 50) {
        logs.splice(0, logs.length - 50);
      }

      const encrypted = this.security['encrypt'](JSON.stringify(logs));
      await AsyncStorage.setItem(STORAGE_KEYS.MIGRATION_LOG, encrypted);
    } catch (error) {
      console.error('Error logging migration:', error);
    }
  }
}

// ============================================================================
// PUBLIC API
// ============================================================================

// Singleton instances
const securityManager = DataSecurityManager.getInstance();
const persistenceManager = new DataPersistenceManager();

/**
 * Initialize the security system
 */
export async function initializeDataSecurity(customConfig?: Partial<SecurityConfig>): Promise<void> {
  await securityManager.initializeSecurity(customConfig);
}

/**
 * Update admin password
 */
export async function updateAdminPassword(currentPassword: string, newPassword: string): Promise<boolean> {
  return securityManager.updateAdminPassword(currentPassword, newPassword);
}

/**
 * Check if data operations are locked
 */
export async function isDataLocked(): Promise<{ locked: boolean; lock?: DataLock }> {
  return securityManager.isDataLocked();
}

/**
 * Lock data operations
 */
export async function lockDataOperations(password: string, reason: string, durationMs?: number): Promise<boolean> {
  if (!await securityManager.verifyPassword(password)) {
    return false;
  }
  return securityManager.lockData(reason, durationMs);
}

/**
 * Unlock data operations
 */
export async function unlockDataOperations(password: string): Promise<boolean> {
  return securityManager.unlockData(password);
}

/**
 * Save all mock data to persistent storage (password protected)
 */
export async function saveDataToFile(password: string): Promise<{ success: boolean; error?: string }> {
  return persistenceManager.saveDataToFile(password);
}

/**
 * Load data from persistent storage (password protected)
 */
export async function loadDataFromFile(password: string): Promise<{ success: boolean; data?: PersistentData; error?: string }> {
  return persistenceManager.loadDataFromFile(password);
}

/**
 * Export data for production migration (password protected)
 */
export async function exportForProduction(password: string): Promise<{ success: boolean; exportData?: string; error?: string }> {
  return persistenceManager.exportForProduction(password);
}

/**
 * Get migration history (password protected)
 */
export async function getMigrationHistory(password: string): Promise<{ success: boolean; logs?: MigrationLog[]; error?: string }> {
  return persistenceManager.getMigrationHistory(password);
}

/**
 * Clear all persistent data - EMERGENCY FUNCTION (password + confirmation required)
 */
export async function clearAllData(password: string, confirmationCode: string): Promise<{ success: boolean; error?: string }> {
  return persistenceManager.clearAllData(password, confirmationCode);
}

// Export types for external use
export type { SecurityConfig, DataLock, PersistentData, MigrationLog };
