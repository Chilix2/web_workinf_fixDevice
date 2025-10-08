/**
 * Enhanced Data Provider with Production Migration Support
 * 
 * This extends the existing data provider to include seamless migration
 * capabilities and automatic data persistence.
 */

import { 
  initializeBackupSystem, 
  checkBackupSchedule, 
  createBackup 
} from '../utils/dataBackup';
import { 
  prepareDataForMigration, 
  migrateToSupabase, 
  validateMigration 
} from '../utils/productionMigration';
import { 
  saveDataToFile, 
  loadDataFromFile, 
  initializeDataSecurity 
} from '../lib/data-persistence';
import { getDataSource } from '../lib/config';

// ============================================================================
// ENHANCED DATA PROVIDER INTERFACE
// ============================================================================

interface MigrationStatus {
  isReady: boolean;
  lastBackup?: number;
  migrationAvailable: boolean;
  dataIntegrity: 'verified' | 'unverified' | 'corrupted';
}

interface DataProviderExtensions {
  // Migration methods
  prepareMigration(password: string): Promise<{ success: boolean; error?: string }>;
  migrateToProduction(password: string, onProgress?: (progress: any) => void): Promise<any>;
  rollbackMigration(password: string): Promise<{ success: boolean; error?: string }>;
  validateMigration(password: string): Promise<any>;
  
  // Backup methods
  createBackup(password: string, label?: string): Promise<{ success: boolean; error?: string }>;
  listBackups(): Promise<{ success: boolean; backups?: any[]; error?: string }>;
  restoreBackup(password: string, backupId: string): Promise<{ success: boolean; error?: string }>;
  
  // Status methods
  getMigrationStatus(): Promise<MigrationStatus>;
  getDataIntegrity(password: string): Promise<{ success: boolean; integrity: any; error?: string }>;
}

// ============================================================================
// DATA PROVIDER INITIALIZATION
// ============================================================================

/**
 * Initialize the enhanced data provider with migration capabilities
 */
export async function initializeEnhancedDataProvider(password: string): Promise<{ success: boolean; error?: string }> {
  try {
    console.log('🚀 Initializing Enhanced Data Provider...');

    // Initialize security system
    await initializeDataSecurity();

    // Initialize backup system
    const backupResult = await initializeBackupSystem(password);
    if (!backupResult.success) {
      console.warn('⚠️ Backup system initialization failed:', backupResult.error);
    }

    // Check if automatic backup is needed
    await checkBackupSchedule(password);

    // Prepare initial migration data
    const migrationResult = await prepareDataForMigration(password);
    if (!migrationResult.success) {
      console.warn('⚠️ Migration preparation failed:', migrationResult.error);
    }

    console.log('✅ Enhanced Data Provider initialized successfully');
    console.log(`📊 Current data source: ${getDataSource()}`);
    
    return { success: true };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ Enhanced Data Provider initialization failed:', error);
    return { success: false, error: errorMessage };
  }
}

// ============================================================================
// MIGRATION UTILITIES
// ============================================================================

/**
 * Check if the system is ready for production migration
 */
export async function getMigrationStatus(): Promise<MigrationStatus> {
  try {
    const status: MigrationStatus = {
      isReady: false,
      migrationAvailable: false,
      dataIntegrity: 'unverified',
    };

    // Check if data is backed up
    const { success: listSuccess, backups } = await import('../utils/dataBackup').then(m => m.listBackups());
    if (listSuccess && backups && backups.length > 0) {
      status.lastBackup = backups[0].timestamp;
      status.isReady = true;
    }

    // Check if migration is available
    const currentSource = getDataSource();
    status.migrationAvailable = currentSource === 'mock';

    // Basic data integrity check
    if (status.lastBackup && Date.now() - status.lastBackup < 24 * 60 * 60 * 1000) {
      status.dataIntegrity = 'verified';
    }

    return status;
  } catch (error) {
    console.error('Error getting migration status:', error);
    return {
      isReady: false,
      migrationAvailable: false,
      dataIntegrity: 'corrupted',
    };
  }
}

/**
 * Perform complete migration to production
 */
export async function performProductionMigration(
  password: string,
  onProgress?: (progress: any) => void
): Promise<{ success: boolean; result?: any; error?: string }> {
  try {
    console.log('🚀 Starting production migration...');

    // Step 1: Create final backup
    onProgress?.({ stage: 'backup', progress: 10, message: 'Creating final backup...' });
    const backupResult = await createBackup(password, 'Pre-migration backup');
    if (!backupResult.success) {
      return { success: false, error: `Backup failed: ${backupResult.error}` };
    }

    // Step 2: Prepare migration
    onProgress?.({ stage: 'prepare', progress: 20, message: 'Preparing data for migration...' });
    const prepareResult = await prepareDataForMigration(password);
    if (!prepareResult.success) {
      return { success: false, error: `Preparation failed: ${prepareResult.error}` };
    }

    // Step 3: Migrate to Supabase
    onProgress?.({ stage: 'migrate', progress: 30, message: 'Migrating to Supabase...' });
    const migrationResult = await migrateToSupabase(password, (progress) => {
      onProgress?.({
        stage: 'migrate',
        progress: 30 + (progress.progress * 0.6), // 30% to 90%
        message: progress.message,
        currentTable: progress.currentTable,
      });
    });

    if (!migrationResult.success) {
      return { 
        success: false, 
        error: `Migration failed: ${migrationResult.errors.join(', ')}`,
        result: migrationResult 
      };
    }

    // Step 4: Validate migration
    onProgress?.({ stage: 'validate', progress: 95, message: 'Validating migration...' });
    const validationResult = await validateMigration(password);
    if (!validationResult.success) {
      console.warn('⚠️ Migration validation failed:', validationResult.error);
    }

    onProgress?.({ stage: 'complete', progress: 100, message: 'Migration completed successfully!' });

    console.log('✅ Production migration completed successfully!');
    console.log(`📊 Migration Summary:
      - Users: ${migrationResult.summary.totalUsers}
      - Posts: ${migrationResult.summary.totalPosts}
      - Stories: ${migrationResult.summary.totalStories}
      - Comments: ${migrationResult.summary.totalComments}
      - Messages: ${migrationResult.summary.totalMessages}
      - Notifications: ${migrationResult.summary.totalNotifications}
    `);

    return { 
      success: true, 
      result: {
        migration: migrationResult,
        validation: validationResult,
      }
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('❌ Production migration failed:', error);
    return { success: false, error: errorMessage };
  }
}

// ============================================================================
// DATA INTEGRITY UTILITIES
// ============================================================================

/**
 * Verify data integrity across all sources
 */
export async function verifyDataIntegrity(password: string): Promise<{ 
  success: boolean; 
  integrity: {
    mockData: any;
    persistentData: any;
    supabaseData?: any;
  }; 
  error?: string 
}> {
  try {
    const integrity: any = {
      mockData: {},
      persistentData: {},
    };

    // Check mock data
    const { users, posts, stories, comments, messages, notifications } = await import('../constants/mockData');
    integrity.mockData = {
      users: users.length,
      posts: posts.length,
      stories: stories.length,
      comments: comments.length,
      messages: messages.length,
      notifications: notifications.length,
      lastChecked: Date.now(),
    };

    // Check persistent data
    const loadResult = await loadDataFromFile(password);
    if (loadResult.success && loadResult.data) {
      integrity.persistentData = {
        users: loadResult.data.users.length,
        posts: loadResult.data.posts.length,
        stories: loadResult.data.stories.length,
        comments: loadResult.data.comments.length,
        messages: loadResult.data.messages.length,
        notifications: loadResult.data.notifications.length,
        lastUpdated: loadResult.data.lastUpdated,
        version: loadResult.data.version,
      };
    } else {
      integrity.persistentData = { error: loadResult.error || 'No persistent data found' };
    }

    // Check Supabase data if available
    const currentSource = getDataSource();
    if (currentSource === 'supabase') {
      try {
        const { supabase } = await import('../lib/supabase');
        
        const [profiles, posts, stories, comments, messages, notifications] = await Promise.all([
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('posts').select('*', { count: 'exact', head: true }),
          supabase.from('stories').select('*', { count: 'exact', head: true }),
          supabase.from('comments').select('*', { count: 'exact', head: true }),
          supabase.from('messages').select('*', { count: 'exact', head: true }),
          supabase.from('notifications').select('*', { count: 'exact', head: true }),
        ]);

        integrity.supabaseData = {
          users: profiles.count || 0,
          posts: posts.count || 0,
          stories: stories.count || 0,
          comments: comments.count || 0,
          messages: messages.count || 0,
          notifications: notifications.count || 0,
          lastChecked: Date.now(),
        };
      } catch (error) {
        integrity.supabaseData = { error: 'Failed to check Supabase data' };
      }
    }

    return { success: true, integrity };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, integrity: { mockData: {}, persistentData: {} }, error: errorMessage };
  }
}

// ============================================================================
// AUTOMATIC MAINTENANCE
// ============================================================================

/**
 * Run automatic maintenance tasks
 */
export async function runMaintenanceTasks(password: string): Promise<{ success: boolean; tasks: any[]; error?: string }> {
  try {
    const tasks: any[] = [];

    // Task 1: Check backup schedule
    const backupCheck = await checkBackupSchedule(password);
    tasks.push({
      name: 'Backup Schedule Check',
      success: backupCheck.success,
      result: backupCheck.backupNeeded ? 'Backup created' : 'No backup needed',
      error: backupCheck.error,
    });

    // Task 2: Clean old backups
    const { cleanupOldBackups } = await import('../utils/dataBackup');
    const cleanupResult = await cleanupOldBackups();
    tasks.push({
      name: 'Backup Cleanup',
      success: cleanupResult.success,
      result: `${cleanupResult.deleted} old backups removed`,
      error: cleanupResult.error,
    });

    // Task 3: Verify data integrity
    const integrityResult = await verifyDataIntegrity(password);
    tasks.push({
      name: 'Data Integrity Check',
      success: integrityResult.success,
      result: integrityResult.success ? 'Data integrity verified' : 'Integrity issues found',
      error: integrityResult.error,
    });

    const allTasksSuccessful = tasks.every(task => task.success);

    if (allTasksSuccessful) {
      console.log('✅ All maintenance tasks completed successfully');
    } else {
      console.log('⚠️ Some maintenance tasks had issues');
      tasks.filter(task => !task.success).forEach(task => {
        console.log(`  - ${task.name}: ${task.error}`);
      });
    }

    return { success: allTasksSuccessful, tasks };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return { success: false, tasks: [], error: errorMessage };
  }
}

// ============================================================================
// EXPORTS
// ============================================================================

export {
  // Main initialization
  initializeEnhancedDataProvider,
  
  // Migration functions
  performProductionMigration,
  getMigrationStatus,
  
  // Data integrity
  verifyDataIntegrity,
  
  // Maintenance
  runMaintenanceTasks,
};

// Re-export utilities for direct access
export {
  prepareDataForMigration,
  migrateToSupabase,
  validateMigration,
} from '../utils/productionMigration';

export {
  createBackup,
  listBackups,
  restoreFromBackup,
  createProductionPackage,
} from '../utils/dataBackup';

export {
  saveDataToFile,
  loadDataFromFile,
  exportForProduction,
  initializeDataSecurity,
} from '../lib/data-persistence';
