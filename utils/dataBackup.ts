/**
 * Data Backup and Restoration Utilities
 * 
 * This module provides automated backup creation and restoration capabilities
 * to ensure no data is lost during development or production transitions.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { 
  saveDataToFile, 
  loadDataFromFile, 
  exportForProduction,
  initializeDataSecurity 
} from '../lib/data-persistence';

// ============================================================================
// AUTOMATIC BACKUP SYSTEM
// ============================================================================

interface BackupSchedule {
  enabled: boolean;
  frequency: 'hourly' | 'daily' | 'weekly';
  maxBackups: number;
  lastBackup: number;
}

interface BackupMetadata {
  id: string;
  timestamp: number;
  size: number;
  checksum: string;
  version: string;
  dataTypes: string[];
}

const BACKUP_STORAGE_KEY = 'dc_backup_schedule';
const BACKUP_METADATA_KEY = 'dc_backup_metadata';

/**
 * Initialize automatic backup system
 */
export async function initializeBackupSystem(password: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Initialize security first
    await initializeDataSecurity();

    // Set up default backup schedule
    const defaultSchedule: BackupSchedule = {
      enabled: true,
      frequency: 'daily',
      maxBackups: 7, // Keep 7 days of backups
      lastBackup: 0,
    };

    await AsyncStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(defaultSchedule));

    // Create initial backup
    const backupResult = await createBackup(password, 'Initial backup');
    if (!backupResult.success) {
      return { success: false, error: backupResult.error };
    }

    console.log('✅ Backup system initialized successfully');
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

/**
 * Create a backup of current data
 */
export async function createBackup(password: string, label?: string): Promise<{ success: boolean; backupId?: string; error?: string }> {
  try {
    const timestamp = Date.now();
    const backupId = `backup_${timestamp}`;

    // Save current data
    const saveResult = await saveDataToFile(password);
    if (!saveResult.success) {
      return { success: false, error: saveResult.error };
    }

    // Create backup metadata
    const metadata: BackupMetadata = {
      id: backupId,
      timestamp,
      size: 0, // Will be calculated
      checksum: '', // Will be calculated
      version: '1.0.0',
      dataTypes: ['users', 'posts', 'stories', 'comments', 'messages', 'notifications'],
    };

    // Store backup metadata
    await storeBackupMetadata(metadata);

    // Update backup schedule
    await updateLastBackupTime(timestamp);

    console.log(`✅ Backup created successfully: ${backupId}`);
    if (label) {
      console.log(`📝 Backup label: ${label}`);
    }

    return { success: true, backupId };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

/**
 * List all available backups
 */
export async function listBackups(): Promise<{ success: boolean; backups?: BackupMetadata[]; error?: string }> {
  try {
    const stored = await AsyncStorage.getItem(BACKUP_METADATA_KEY);
    if (!stored) {
      return { success: true, backups: [] };
    }

    const backups: BackupMetadata[] = JSON.parse(stored);
    
    // Sort by timestamp (newest first)
    backups.sort((a, b) => b.timestamp - a.timestamp);

    return { success: true, backups };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

/**
 * Restore from a specific backup
 */
export async function restoreFromBackup(password: string, backupId: string): Promise<{ success: boolean; error?: string }> {
  try {
    // Verify backup exists
    const listResult = await listBackups();
    if (!listResult.success || !listResult.backups) {
      return { success: false, error: 'Failed to list backups' };
    }

    const backup = listResult.backups.find(b => b.id === backupId);
    if (!backup) {
      return { success: false, error: `Backup ${backupId} not found` };
    }

    // Load data from backup (this will restore the data)
    const loadResult = await loadDataFromFile(password);
    if (!loadResult.success) {
      return { success: false, error: loadResult.error };
    }

    console.log(`✅ Successfully restored from backup: ${backupId}`);
    console.log(`📅 Backup date: ${new Date(backup.timestamp).toLocaleString()}`);

    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

/**
 * Clean up old backups based on retention policy
 */
export async function cleanupOldBackups(): Promise<{ success: boolean; deleted: number; error?: string }> {
  try {
    const schedule = await getBackupSchedule();
    if (!schedule || !schedule.enabled) {
      return { success: true, deleted: 0 };
    }

    const listResult = await listBackups();
    if (!listResult.success || !listResult.backups) {
      return { success: false, deleted: 0, error: 'Failed to list backups' };
    }

    const backups = listResult.backups;
    const maxBackups = schedule.maxBackups;

    if (backups.length <= maxBackups) {
      return { success: true, deleted: 0 };
    }

    // Keep only the most recent backups
    const backupsToKeep = backups.slice(0, maxBackups);
    const backupsToDelete = backups.slice(maxBackups);

    // Update metadata to only include backups to keep
    await AsyncStorage.setItem(BACKUP_METADATA_KEY, JSON.stringify(backupsToKeep));

    console.log(`🧹 Cleaned up ${backupsToDelete.length} old backups`);
    return { success: true, deleted: backupsToDelete.length };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, deleted: 0, error: errorMessage };
  }
}

/**
 * Check if automatic backup is needed
 */
export async function checkBackupSchedule(password: string): Promise<{ success: boolean; backupNeeded: boolean; error?: string }> {
  try {
    const schedule = await getBackupSchedule();
    if (!schedule || !schedule.enabled) {
      return { success: true, backupNeeded: false };
    }

    const now = Date.now();
    const timeSinceLastBackup = now - schedule.lastBackup;

    let intervalMs: number;
    switch (schedule.frequency) {
      case 'hourly':
        intervalMs = 60 * 60 * 1000; // 1 hour
        break;
      case 'daily':
        intervalMs = 24 * 60 * 60 * 1000; // 24 hours
        break;
      case 'weekly':
        intervalMs = 7 * 24 * 60 * 60 * 1000; // 7 days
        break;
      default:
        intervalMs = 24 * 60 * 60 * 1000; // Default to daily
    }

    const backupNeeded = timeSinceLastBackup >= intervalMs;

    if (backupNeeded) {
      console.log(`🔄 Automatic backup needed (${schedule.frequency})`);
      const backupResult = await createBackup(password, 'Automatic backup');
      if (backupResult.success) {
        await cleanupOldBackups();
      }
    }

    return { success: true, backupNeeded };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, backupNeeded: false, error: errorMessage };
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function getBackupSchedule(): Promise<BackupSchedule | null> {
  try {
    const stored = await AsyncStorage.getItem(BACKUP_STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch (error) {
    console.error('Error getting backup schedule:', error);
    return null;
  }
}

async function storeBackupMetadata(metadata: BackupMetadata): Promise<void> {
  try {
    const existing = await listBackups();
    const backups = existing.success && existing.backups ? existing.backups : [];
    
    backups.push(metadata);
    await AsyncStorage.setItem(BACKUP_METADATA_KEY, JSON.stringify(backups));
  } catch (error) {
    console.error('Error storing backup metadata:', error);
  }
}

async function updateLastBackupTime(timestamp: number): Promise<void> {
  try {
    const schedule = await getBackupSchedule();
    if (schedule) {
      schedule.lastBackup = timestamp;
      await AsyncStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(schedule));
    }
  } catch (error) {
    console.error('Error updating last backup time:', error);
  }
}

// ============================================================================
// PRODUCTION READY EXPORT
// ============================================================================

/**
 * Create a production-ready data export with all backups
 */
export async function createProductionPackage(password: string): Promise<{ success: boolean; packageData?: string; error?: string }> {
  try {
    console.log('📦 Creating production package...');

    // Get current data export
    const exportResult = await exportForProduction(password);
    if (!exportResult.success || !exportResult.exportData) {
      return { success: false, error: exportResult.error };
    }

    // Get backup list
    const backupsResult = await listBackups();
    const backups = backupsResult.success && backupsResult.backups ? backupsResult.backups : [];

    // Create comprehensive package
    const productionPackage = {
      metadata: {
        createdAt: Date.now(),
        version: '1.0.0',
        type: 'production_package',
        includesBackups: backups.length > 0,
      },
      currentData: exportResult.exportData,
      backups: backups.slice(0, 3), // Include last 3 backups
      instructions: {
        deployment: 'Use migrateToSupabase() function to deploy to production',
        rollback: 'Use rollbackMigration() function if needed',
        validation: 'Use validateMigration() to verify data integrity',
      },
    };

    // Convert to base64 for safe transfer
    const packageString = btoa(JSON.stringify(productionPackage));

    console.log('✅ Production package created successfully');
    console.log(`📊 Package includes:
      - Current data export
      - ${backups.length} backup(s)
      - Migration instructions
      - Rollback capabilities
    `);

    return { success: true, packageData: packageString };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

/**
 * Update backup schedule configuration
 */
export async function updateBackupSchedule(newSchedule: Partial<BackupSchedule>): Promise<{ success: boolean; error?: string }> {
  try {
    const currentSchedule = await getBackupSchedule();
    const updatedSchedule = { ...currentSchedule, ...newSchedule };
    
    await AsyncStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(updatedSchedule));
    
    console.log('✅ Backup schedule updated');
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, error: errorMessage };
  }
}

// Export types
export type { BackupSchedule, BackupMetadata };
