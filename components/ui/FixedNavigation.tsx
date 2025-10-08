import React from 'react';
import { View, TouchableOpacity, Image, StyleSheet, Text, Platform } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { MessageCircle, Settings2 } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getProfileImageStyle } from '../../utils/profileImageUtils';

const PURPLE_THEME = {
  primary: '#8B5CF6', // Purple-500
  secondary: '#A78BFA', // Purple-400
  accent: '#C4B5FD', // Purple-300
};

interface FixedNavigationProps {
  currentScreen?: string;
  currentTab?: string;
  headerTitle?: string;
}

export function FixedNavigation({ currentScreen, currentTab, headerTitle }: FixedNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  const navigationButtons = [
    { 
      icon: MessageCircle, 
      route: '/your-profile/inbox', 
      label: 'Inbox',
      hasNotification: true,
      notificationCount: 3
    },
    { 
      icon: Settings2, 
      route: '/your-profile/settings', 
      label: 'Settings',
      hasNotification: false
    },
    { 
      type: 'avatar',
      route: '/(creator)/user1', // Current user profile
      label: 'Profile',
      hasNotification: false
    }
  ];

  const isCurrentRoute = (route: string) => {
    return pathname === route || pathname.includes(route);
  };

  const getDynamicHeaderTitle = () => {
    if (headerTitle) return headerTitle;
    if (currentScreen === 'inbox') {
      if (currentTab === 'aftermarket') return 'Aftermarket';
      if (currentTab === 'notifications') return 'Notifications';
      return 'Inbox';
    }
    return '';
  };

  return (
    <View style={[styles.container, { top: insets.top + 10 }]}>
      {/* Dynamic Header Title */}
      {currentScreen === 'inbox' && (
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>{getDynamicHeaderTitle()}</Text>
        </View>
      )}
      <View style={styles.navigationDots}>
        {navigationButtons.map((button, index) => (
          <TouchableOpacity
            key={button.route}
            style={[
              styles.navDot,
              isCurrentRoute(button.route) && styles.activeDot
            ]}
            onPress={() => router.push(button.route as any)}
          >
            {button.type === 'avatar' ? (
              <View style={styles.avatarContainer}>
                <Image 
                  source={{ uri: 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg' }} 
                  style={[
                    styles.profileAvatar,
                    getProfileImageStyle({ isDesigner: false }, 32),
                    isCurrentRoute(button.route) && styles.activeAvatar
                  ]}
                />
              </View>
            ) : (
              <View style={styles.iconContainer}>
                <View style={styles.iconWithShadow}>
                  <button.icon 
                    size={isCurrentRoute(button.route) ? 24 : 20} 
                    color={isCurrentRoute(button.route) ? "white" : "rgba(255, 255, 255, 0.9)"} 
                    strokeWidth={isCurrentRoute(button.route) ? 2.5 : 2}
                  />
                </View>
                {button.hasNotification && (
                  <View style={styles.notificationContainer}>
                    {button.notificationCount && button.notificationCount > 0 ? (
                      <View style={styles.countBadge}>
                        <Text style={styles.countText}>
                          {button.notificationCount > 99 ? '99+' : button.notificationCount}
                        </Text>
                      </View>
                    ) : (
                      <View style={styles.redDot} />
                    )}
                  </View>
                )}
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 1000,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.7)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  navigationDots: {
    flexDirection: 'row',
    gap: 12,
  },
  navDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  activeDot: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: PURPLE_THEME.primary,
    borderColor: PURPLE_THEME.primary,
    borderWidth: 2,
    shadowColor: PURPLE_THEME.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconContainer: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  activeAvatar: {
    width: 36,
    height: 36,
    borderColor: PURPLE_THEME.primary,
    borderWidth: 3,
    shadowColor: PURPLE_THEME.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  notificationContainer: {
    position: 'absolute',
    top: -4,
    right: -4,
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
    borderWidth: 1,
    borderColor: 'white',
  },
  countBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF3B30',
    borderWidth: 1,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  countText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  iconWithShadow: {
    ...Platform.select({
      web: {
        filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.4)) drop-shadow(0 0 1px rgba(0,0,0,0.6))',
      },
      default: {
        shadowColor: 'rgba(0, 0, 0, 0.8)',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.8,
        shadowRadius: 1,
        elevation: 2,
      },
    }),
  },
});
