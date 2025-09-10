# Comprehensive Logging System

## Overview

A complete logging and debugging system has been implemented to monitor all controls, bugs, and system behavior in real-time.

## 🔧 Components

### 1. Logger Utility (`utils/logger.ts`)
- **Centralized logging** with different log levels (DEBUG, INFO, WARN, ERROR)
- **Category-based logging** for easy filtering
- **Automatic error capturing** for unhandled errors and promise rejections
- **Log persistence** in memory with configurable limits
- **Export functionality** for sharing logs

### 2. Debug Dashboard (`components/debug/DebugDashboard.tsx`)
- **Real-time log monitoring** with auto-refresh
- **Advanced filtering** by category and log level
- **Log export** functionality for sharing with developers
- **Built-in diagnostics** for auth, database, and system checks
- **Interactive log details** with full stack traces

### 3. Floating Debug Button (`components/debug/FloatingDebugButton.tsx`)
- **Always accessible** debug button (development only)
- **Visual indicators** for errors and warnings
- **Draggable interface** that snaps to screen edges
- **Quick access** to the full debug dashboard

## 📊 Logging Categories

### AUTH
- User authentication attempts
- Session management
- Password resets and OTP verification
- Profile updates

### SUPABASE
- Database queries and responses
- Connection status
- API errors and rate limiting
- Storage operations

### UI
- User interactions
- Screen navigation
- Form submissions
- Component lifecycle events

### API
- External API calls
- Network requests and responses
- Rate limiting and retries

### NAVIGATION
- Route changes
- Deep link handling
- Tab switches

### GLOBAL
- Unhandled errors
- Promise rejections
- System-level issues

## 🚀 Usage Examples

### Basic Logging
```typescript
import { logger, authLogger, uiLogger } from '../utils/logger';

// Category-specific logging
authLogger.info('User signed in', { userId: '123', email: 'user@example.com' });
uiLogger.error('Button click failed', error, { buttonId: 'submit' });

// General logging
logger.debug('CUSTOM', 'Debug information', { data: someData });
```

### Error Handling
```typescript
try {
  await riskyOperation();
} catch (error) {
  authLogger.error('Operation failed', error, { context: 'signup' });
  throw error;
}
```

### Performance Monitoring
```typescript
const startTime = Date.now();
await operation();
logger.info('PERFORMANCE', 'Operation completed', { 
  duration: Date.now() - startTime,
  operation: 'dataLoad'
});
```

## 🔍 Debug Features

### Floating Debug Button
- **Location**: Always visible in development mode
- **Indicators**:
  - 🐛 Red = Errors present
  - ⚠️ Orange = Warnings present  
  - 🔧 Green = All good
- **Counter**: Shows number of errors/warnings/total logs

### Debug Dashboard Features
1. **Real-time Logs**: Auto-refreshing log display
2. **Filtering**: Filter by category, level, or text search
3. **Export**: Share logs via system share sheet
4. **Diagnostics**: Run comprehensive system checks
5. **Log Details**: Tap any log for full details including stack traces

### Built-in Diagnostics
- **Auth State**: Current user session and profile
- **Database Access**: Connection and table accessibility
- **Device Info**: Platform, browser, and system details
- **Network Status**: API connectivity and response times

## 📱 Mobile Integration

### Automatic Error Capture
- **Global Error Handler**: Captures all unhandled JavaScript errors
- **Promise Rejection Handler**: Catches unhandled promise rejections
- **React Native Errors**: Integrates with React Native's error boundary system

### Performance Optimized
- **Memory Management**: Automatic log rotation (max 1000 entries)
- **Efficient Rendering**: Virtualized log display for large datasets
- **Background Processing**: Non-blocking log operations

## 🛠️ Development Tools

### Console Integration
All logs are also output to the browser/debugger console with:
- **Color coding** for different log levels
- **Emoji indicators** for quick visual scanning
- **Structured data** for easy inspection

### Log Levels
1. **DEBUG** 🔍: Detailed development information
2. **INFO** ✅: General application flow
3. **WARN** ⚠️: Potentially problematic situations
4. **ERROR** ❌: Error conditions that need attention

## 📋 Monitoring Capabilities

### Real-time Monitoring
- **Live log streaming** with auto-refresh
- **Error rate tracking** with visual indicators
- **Category-based metrics** for system health
- **Performance metrics** for operation timing

### Historical Analysis
- **Log persistence** during app session
- **Error frequency** tracking
- **Category distribution** analysis
- **Recent error summaries**

## 🔧 Configuration

### Log Level Control
```typescript
import { logger, LogLevel } from '../utils/logger';

// Set minimum log level (hides DEBUG and INFO in production)
logger.setLogLevel(LogLevel.WARN);
```

### Custom Categories
```typescript
// Create custom logger for specific features
const customLogger = {
  debug: (msg: string, data?: any) => logger.debug('CUSTOM_FEATURE', msg, data),
  info: (msg: string, data?: any) => logger.info('CUSTOM_FEATURE', msg, data),
  // ... etc
};
```

## 🚨 Error Tracking

### Automatic Error Detection
- **Syntax Errors**: JavaScript parsing errors
- **Runtime Errors**: Execution failures
- **Network Errors**: API call failures
- **Authentication Errors**: Login/signup issues
- **Database Errors**: Supabase operation failures

### Error Context
Each error log includes:
- **Timestamp**: When the error occurred
- **Stack Trace**: Full error stack for debugging
- **Context Data**: Relevant application state
- **User Actions**: What the user was doing
- **System Info**: Device and browser details

## 📊 Analytics & Insights

### Usage Patterns
- **Screen Navigation**: Track user flow through the app
- **Feature Usage**: Monitor which features are used most
- **Error Patterns**: Identify common failure points
- **Performance Bottlenecks**: Find slow operations

### System Health
- **Error Rate**: Percentage of operations that fail
- **Response Times**: API and database performance
- **User Experience**: Interaction success rates
- **Resource Usage**: Memory and performance metrics

## 🎯 Production Considerations

### Performance Impact
- **Minimal Overhead**: Efficient logging with minimal performance impact
- **Memory Management**: Automatic cleanup and rotation
- **Network Optimization**: Batch log uploads (when implemented)

### Privacy & Security
- **Data Sanitization**: Sensitive data is filtered from logs
- **Local Storage**: Logs stored locally, not transmitted by default
- **User Control**: Users can clear logs at any time

## 🔄 Future Enhancements

### Planned Features
1. **Remote Logging**: Send logs to external monitoring service
2. **Crash Reporting**: Automatic crash report generation
3. **Performance Monitoring**: Detailed performance metrics
4. **User Feedback**: Integration with user feedback system
5. **A/B Testing**: Log-based feature flag monitoring

This logging system provides comprehensive visibility into your app's behavior, making debugging and monitoring much more effective.

