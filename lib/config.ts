/**
 * Application Configuration
 * 
 * Central place to configure your app's behavior, including
 * data source switching between mock and Supabase.
 */

// ============================================================================
// DATA SOURCE CONFIGURATION
// ============================================================================

/**
 * Data source configuration
 * 
 * Controls which data provider to use:
 * - 'mock': Use mock data (great for development/testing)
 * - 'supabase': Use Supabase (production)
 * - 'auto': Automatically choose based on environment
 */
export type DataSource = 'mock' | 'supabase' | 'auto';

export const APP_CONFIG = {
  // Data source selection
  dataSource: (process.env.EXPO_PUBLIC_DATA_SOURCE as DataSource) || 'auto',
  
  // Environment detection
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  
  // Feature flags
  features: {
    enableSupabaseAuth: process.env.EXPO_PUBLIC_ENABLE_SUPABASE_AUTH === 'true',
    enableMockAuth: process.env.EXPO_PUBLIC_ENABLE_MOCK_AUTH !== 'false', // Default true
    enableAnalytics: process.env.EXPO_PUBLIC_ENABLE_ANALYTICS === 'true',
    enablePushNotifications: process.env.EXPO_PUBLIC_ENABLE_PUSH === 'true',
  },
  
  // API Configuration
  api: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  },
  
  // App behavior
  app: {
    storyDuration: 15000, // 15 seconds
    maxUploadSize: 10 * 1024 * 1024, // 10MB
    cacheTimeout: 5 * 60 * 1000, // 5 minutes
  }
};

/**
 * Determine which data source to use
 */
export function getDataSource(): 'mock' | 'supabase' {
  const { dataSource, isDevelopment } = APP_CONFIG;
  
  switch (dataSource) {
    case 'mock':
      return 'mock';
    case 'supabase':
      return 'supabase';
    case 'auto':
    default:
      // Auto mode: use mock in development, Supabase in production
      return isDevelopment ? 'mock' : 'supabase';
  }
}

/**
 * Check if we should use mock data
 */
export function shouldUseMockData(): boolean {
  return getDataSource() === 'mock';
}

/**
 * Check if Supabase is properly configured
 */
export function isSupabaseConfigured(): boolean {
  return !!(APP_CONFIG.api.supabaseUrl && APP_CONFIG.api.supabaseAnonKey);
}

/**
 * Validate configuration and provide helpful error messages
 */
export function validateConfig(): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];
  const dataSource = getDataSource();
  
  if (dataSource === 'supabase' && !isSupabaseConfigured()) {
    errors.push(
      'Supabase is not configured. Please set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY environment variables.'
    );
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
}

// ============================================================================
// ENVIRONMENT SETUP HELPER
// ============================================================================

/**
 * Print configuration info to console (useful for debugging)
 */
export function logConfigInfo() {
  const dataSource = getDataSource();
  const validation = validateConfig();
  
  console.log('🔧 App Configuration:');
  console.log(`   Data Source: ${dataSource}`);
  console.log(`   Environment: ${APP_CONFIG.isDevelopment ? 'development' : 'production'}`);
  console.log(`   Supabase Configured: ${isSupabaseConfigured()}`);
  
  if (!validation.isValid) {
    console.warn('⚠️  Configuration Issues:');
    validation.errors.forEach(error => console.warn(`   - ${error}`));
  }
  
  if (dataSource === 'mock') {
    console.log('📝 Using mock data - perfect for development!');
    console.log('   To switch to Supabase: set EXPO_PUBLIC_DATA_SOURCE=supabase');
  } else {
    console.log('🚀 Using Supabase - production ready!');
    console.log('   To switch to mock: set EXPO_PUBLIC_DATA_SOURCE=mock');
  }
}
