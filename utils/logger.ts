import { Platform } from 'react-native';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  category?: string;
  details?: any;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 100;

  private formatMessage(level: LogLevel, message: string, category?: string, details?: any): LogEntry {
    return {
      level,
      message,
      timestamp: new Date().toISOString(),
      category,
      details
    };
  }

  private log(entry: LogEntry) {
    // Add to logs array
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Format for console
    const prefix = `[${entry.timestamp}] ${entry.level.toUpperCase()}${entry.category ? ` [${entry.category}]` : ''}:`;
    
    // Log to console with appropriate method
    switch (entry.level) {
      case 'error':
        console.error(prefix, entry.message, entry.details || '');
        break;
      case 'warn':
        console.warn(prefix, entry.message, entry.details || '');
        break;
      case 'debug':
        console.debug(prefix, entry.message, entry.details || '');
        break;
      default:
        console.log(prefix, entry.message, entry.details || '');
    }
  }

  info(message: string, category?: string, details?: any) {
    this.log(this.formatMessage('info', message, category, details));
  }

  warn(message: string, category?: string, details?: any) {
    this.log(this.formatMessage('warn', message, category, details));
  }

  error(message: string, category?: string, details?: any) {
    this.log(this.formatMessage('error', message, category, details));
  }

  debug(message: string, category?: string, details?: any) {
    this.log(this.formatMessage('debug', message, category, details));
  }

  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  getLogsSummary() {
    const total = this.logs.length;
    const errors = this.logs.filter(log => log.level === 'error').length;
    const warnings = this.logs.filter(log => log.level === 'warn').length;
    return {
      total,
      errors,
      warnings,
      logs: this.getLogs()
    };
  }

  clearLogs() {
    this.logs = [];
  }
}

export const logger = new Logger();

// Debug helper for Supabase
export const supabaseLogger = {
  info: (msg: string, details?: any) => logger.info(msg, 'Supabase', details),
  debug: (msg: string, details?: any) => logger.debug(msg, 'Supabase', details),
  error: (msg: string, details?: any) => logger.error(msg, 'Supabase', details),
  warn: (msg: string, details?: any) => logger.warn(msg, 'Supabase', details),
  logDebug: (msg: string) => logger.debug(msg, 'Supabase'),
  logError: (msg: string) => logger.error(msg, 'Supabase')
};

// Debug helper for Metro bundler
export const metroBundlerLogger = {
  log: (msg: string) => logger.info(msg, 'Metro'),
  error: (msg: string) => logger.error(msg, 'Metro'),
  warn: (msg: string) => logger.warn(msg, 'Metro')
};

// Debug helper for Authentication
export const authLogger = {
  info: (msg: string, details?: any) => logger.info(msg, 'Auth', details),
  log: (msg: string) => logger.info(msg, 'Auth'),
  error: (msg: string, details?: any) => logger.error(msg, 'Auth', details),
  warn: (msg: string, details?: any) => logger.warn(msg, 'Auth', details),
  debug: (msg: string, details?: any) => logger.debug(msg, 'Auth', details)
};

// Debug helper for UI components
export const uiLogger = {
  info: (msg: string, details?: any) => logger.info(msg, 'UI', details),
  warn: (msg: string, details?: any) => logger.warn(msg, 'UI', details),
  error: (msg: string, error?: any, details?: any) => logger.error(msg, 'UI', { error, ...details }),
  debug: (msg: string, details?: any) => logger.debug(msg, 'UI', details)
};

// Platform detection for debugging
export const platformInfo = {
  platform: Platform.OS,
  version: Platform.Version,
  isWeb: Platform.OS === 'web'
};