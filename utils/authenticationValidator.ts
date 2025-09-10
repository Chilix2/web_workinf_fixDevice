/**
 * Authentication Validator
 * Ensures that authentication is properly enforced throughout the app
 */

import { supabase } from '../lib/supabase';
import { logger } from './logger';

export class AuthenticationValidator {
  /**
   * Check if user has a valid session
   */
  static async hasValidSession(): Promise<boolean> {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        logger.error('Error checking session', error);
        return false;
      }
      
      if (!session) {
        logger.info('No active session found');
        return false;
      }
      
      // Check if session is expired
      const expiresAt = session.expires_at;
      if (expiresAt && expiresAt * 1000 < Date.now()) {
        logger.warn('Session has expired');
        return false;
      }
      
      logger.info('Valid session found', { userId: session.user.id });
      return true;
    } catch (error) {
      logger.error('Failed to validate session', error);
      return false;
    }
  }
  
  /**
   * Check if user has completed onboarding
   */
  static async hasCompletedOnboarding(userId: string): Promise<boolean> {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('username, outfit_style, created_at')
        .eq('id', userId)
        .single();
      
      if (error) {
        logger.error('Error checking onboarding status', error);
        return false;
      }
      
      const isComplete = !!(profile?.username && profile?.outfit_style);
      logger.info('Onboarding status checked', { userId, complete: isComplete });
      return isComplete;
    } catch (error) {
      logger.error('Failed to check onboarding status', error);
      return false;
    }
  }
  
  /**
   * Verify authentication requirements for protected routes
   */
  static async verifyProtectedRoute(routeName: string): Promise<{
    allowed: boolean;
    reason?: string;
    redirectTo?: string;
  }> {
    logger.info(`Verifying access to protected route: ${routeName}`);
    
    // Check for valid session
    const hasSession = await this.hasValidSession();
    if (!hasSession) {
      return {
        allowed: false,
        reason: 'No valid session found',
        redirectTo: '/'
      };
    }
    
    // Get current session
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      return {
        allowed: false,
        reason: 'Session not found',
        redirectTo: '/'
      };
    }
    
    // Check onboarding for main app routes
    const mainAppRoutes = ['(tabs)', '(stories)', '(creator)'];
    const isMainAppRoute = mainAppRoutes.some(route => routeName.includes(route));
    
    if (isMainAppRoute) {
      const hasCompleted = await this.hasCompletedOnboarding(session.user.id);
      if (!hasCompleted) {
        return {
          allowed: false,
          reason: 'Onboarding not completed',
          redirectTo: '/(onboarding)/personal-info-simple'
        };
      }
    }
    
    // Check if user is in onboarding but has already completed it
    if (routeName.includes('(onboarding)')) {
      const hasCompleted = await this.hasCompletedOnboarding(session.user.id);
      if (hasCompleted) {
        return {
          allowed: false,
          reason: 'Onboarding already completed',
          redirectTo: '/(tabs)/home'
        };
      }
    }
    
    return {
      allowed: true
    };
  }
  
  /**
   * Monitor authentication state changes
   */
  static monitorAuthState(callback: (isAuthenticated: boolean) => void) {
    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      logger.info('Auth state changed', { event, hasSession: !!session });
      
      switch (event) {
        case 'SIGNED_IN':
          logger.info('User signed in', { userId: session?.user.id });
          callback(true);
          break;
          
        case 'SIGNED_OUT':
          logger.info('User signed out');
          callback(false);
          break;
          
        case 'TOKEN_REFRESHED':
          logger.info('Session token refreshed');
          callback(true);
          break;
          
        case 'USER_UPDATED':
          logger.info('User data updated');
          callback(!!session);
          break;
          
        default:
          callback(!!session);
      }
    });
    
    return subscription;
  }
  
  /**
   * Force re-authentication if session is invalid
   */
  static async forceReauthentication(): Promise<void> {
    logger.warn('Forcing re-authentication');
    
    try {
      await supabase.auth.signOut();
      logger.info('User signed out for re-authentication');
    } catch (error) {
      logger.error('Failed to sign out user', error);
    }
  }
}

export default AuthenticationValidator;
