import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Image, SectionList } from 'react-native';
import { useRouter } from 'expo-router';
import { Bell, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { users, notifications, getUserById } from '../../constants/mockData';
import { formatIndividualNotificationDate } from '../../utils/timeFormatters';
import { activeTheme } from '../../constants/themes';
import { createTextShadow } from '../../utils/shadowUtils';
import { groupByTimeBucket } from '../../utils/timeBuckets';
import StoryRing from '../ui/StoryRing';

const DEFAULT_BACKGROUND = 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1974&auto=format&fit=crop';

export default function NotificationsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [background] = useState(DEFAULT_BACKGROUND);

  const themeStyles = useMemo(() => ({
    container: {
      backgroundColor: activeTheme.colors.background,
    },
  }), []);

  const groupedNotifications = React.useMemo(() => {
    const userNotifications = notifications
      .filter(n => n.userId === 'user1')
      .map(n => ({ ...n, timestamp: new Date(n.createdAt) }))
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return groupByTimeBucket(userNotifications);
  }, [notifications]);

  const handleUserPress = (userId: string) => {
    const user = getUserById(userId);
    if (user) {
      if (user.isDesigner) {
        router.push(`/(creator)/designer/${userId}`);
      } else {
        router.push(`/(creator)/user/${userId}`);
      }
    }
  };

  const renderNotificationItem = ({ item, section }) => {
    const mainUser = getUserById(item.relatedUserIds[0]);
    const additionalUsers = item.relatedUserIds.length - 1;

    if (!mainUser) return null;

    const getActionAndContent = (content: string) => {
      const actions = {
        'liked': 'liked',
        'commented:': 'commented:',
        'started following': 'started following',
        'mentioned you in': 'mentioned you in',
      };

      for (const [key, value] of Object.entries(actions)) {
        if (content.includes(key)) {
          return {
            action: value,
            remainingContent: content.replace(key, '').trim()
          };
        }
      }

      return { action: '', remainingContent: content };
    };

    const { action, remainingContent } = getActionAndContent(item.content);

    return (
      <TouchableOpacity style={styles.notificationItem}>
        <View style={styles.notificationLeft}>
          {item.relatedUserIds.length > 0 && (
            <StoryRing
              user={mainUser}
              size={44}
              onPress={() => handleUserPress(mainUser.id)}
            />
          )}
          {additionalUsers > 0 && (
            <View style={styles.additionalUsersBadge}>
              <Text style={styles.additionalUsersText}>+{additionalUsers}</Text>
            </View>
          )}
        </View>

        <View style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <Text style={styles.notificationUsername} numberOfLines={2} ellipsizeMode="tail">
              {mainUser.username}
            </Text>
            <Text style={styles.notificationTime}>
              {formatIndividualNotificationDate(item.createdAt, section.title)}
            </Text>
          </View>

          <Text style={styles.notificationText}>
            {additionalUsers > 0 && <Text>and {additionalUsers} others </Text>}
            {action && <Text style={styles.notificationAction}>{action}</Text>}
            <Text>{remainingContent}</Text>
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section: { title } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={[styles.container, themeStyles.container]}>
      <Image source={{ uri: background }} style={styles.background} />
      
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Bell size={24} color="#FFFFFF" strokeWidth={2} />
            <Text style={styles.title}>Notifications</Text>
          </View>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <X size={24} color="#FFFFFF" strokeWidth={2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Notifications Content */}
      <ScrollView 
        style={styles.scrollContainer} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
      >
        <View style={styles.notificationsWrapper}>
          <SectionList
            sections={groupedNotifications}
            renderItem={renderNotificationItem}
            renderSectionHeader={renderSectionHeader}
            keyExtractor={(item, index) => `notification-${item.id}-${index}`}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.notificationsList}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.7,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: 'white',
    ...createTextShadow('rgba(0, 0, 0, 0.75)', { x: 0, y: 1 }, 3),
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContainer: {
    flex: 1,
  },
  notificationsWrapper: {
    paddingHorizontal: 20,
  },
  notificationsList: {
    paddingBottom: 20,
  },
  sectionHeader: {
    paddingVertical: 12,
    paddingHorizontal: 0,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    ...createTextShadow('rgba(0, 0, 0, 0.5)', { x: 0, y: 1 }, 2),
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  notificationLeft: {
    position: 'relative',
    marginRight: 12,
  },
  additionalUsersBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: activeTheme.colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  additionalUsersText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  notificationContent: {
    flex: 1,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  notificationUsername: {
    fontSize: 15,
    fontWeight: '600',
    color: 'white',
    flex: 1,
    marginRight: 8,
  },
  notificationTime: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '500',
  },
  notificationText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 18,
  },
  notificationAction: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
