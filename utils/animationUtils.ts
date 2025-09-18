import { Platform } from 'react-native';

/**
 * Cross-platform animation utility
 * Returns true for native driver on iOS/Android, false on web
 */
export const useNativeDriver = Platform.OS !== 'web';

/**
 * Animation configuration with platform-specific native driver
 */
export const createAnimationConfig = (config: any) => ({
  ...config,
  useNativeDriver,
});

/**
 * Timing animation with platform-specific native driver
 */
export const createTimingConfig = (toValue: number, duration: number = 200, additionalConfig: any = {}) => ({
  toValue,
  duration,
  useNativeDriver,
  ...additionalConfig,
});

/**
 * Spring animation with platform-specific native driver
 */
export const createSpringConfig = (toValue: number, additionalConfig: any = {}) => ({
  toValue,
  useNativeDriver,
  tension: 100,
  friction: 8,
  ...additionalConfig,
});
