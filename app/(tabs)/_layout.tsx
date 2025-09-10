import React from 'react';
import { View, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, Search, Users, User } from 'lucide-react-native';
import { Image } from 'expo-image';
import { responsiveSizes, isSmallScreen } from '../../utils/screenUtils';
import { useUser } from '../../hooks/useUser';
import UserAvatar from '../../components/ui/UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';
import { users } from '../../constants/mockData';

export default function TabLayout() {
  // Get current user from Supabase authentication
  const { profile } = useUser();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#8B5CF6',
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
          paddingBottom: responsiveSizes.xs,
          paddingTop: responsiveSizes.xs,
          height: responsiveSizes.tabBarHeight,
        },
        tabBarLabelStyle: {
          fontSize: 0, // Hide labels
        },
        tabBarShowLabel: false, // Hide all labels
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <Home size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="search"
        options={{
          title: 'Search',
          tabBarIcon: ({ color, size }) => (
            <Search size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="upload"
        options={{
          tabBarLabel: '',
          tabBarIcon: ({ focused }) => (
            <View style={{
              width: 36, // Fixed size to match other icons
              height: 36,
              borderRadius: 18, // Perfect circle
              backgroundColor: focused ? '#8B5CF6' : '#ffffff',
              borderWidth: 2,
              borderColor: '#8B5CF6',
              alignItems: 'center',
              justifyContent: 'center',
              marginTop: 0, // Remove negative margin for perfect alignment
              marginBottom: 0,
              elevation: focused ? 6 : 3,
              shadowColor: '#8B5CF6',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: focused ? 0.25 : 0.1,
              shadowRadius: focused ? 6 : 3,
            }}>
              <Text style={{
                fontSize: 22, // Optimized size for perfect centering
                fontWeight: '300', // Lighter weight for better centering
                color: focused ? '#ffffff' : '#8B5CF6',
                lineHeight: 22, // Match fontSize exactly
                textAlign: 'center',
                textAlignVertical: 'center', // Android centering
                includeFontPadding: false, // Remove default padding on Android
                marginTop: -1, // Fine-tune vertical centering
              }}>+</Text>
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: 'Community',
          tabBarIcon: ({ color, size }) => (
            <Users size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="your-profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ focused, color, size }) => {
            // Get the actual current user from mock data
            const mockCurrentUser = users.find(u => u.username === 'current_user');
            
            // Create user object with actual current user data or fallback
            const currentUser = {
              id: profile?.id || mockCurrentUser?.id || 'current_user',
              username: profile?.username || mockCurrentUser?.username || 'You',
              name: profile?.full_name || mockCurrentUser?.name || 'You',
              avatar: profile?.photo_url || mockCurrentUser?.avatar || 'https://ui-avatars.com/api/?name=User&background=8B5CF6&color=fff',
              bio: mockCurrentUser?.bio || '',
              quote: mockCurrentUser?.quote || '',
              followerCount: mockCurrentUser?.followerCount || 0,
              followingCount: mockCurrentUser?.followingCount || 0,
              postCount: mockCurrentUser?.postCount || 0,
              isCurrentUser: true,
              isDesigner: false, // Always false for round avatar
              dcPoints: mockCurrentUser?.dcPoints || 0,
              impressions: mockCurrentUser?.impressions || 0,
              isAd: false,
            };
            
            return (
              <View style={{
                width: 28,
                height: 28,
                borderWidth: focused ? 2 : 0,
                borderColor: '#8B5CF6',
                borderRadius: 14,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
              }}>
                <UserAvatar
                  user={currentUser}
                  size={AvatarSize.SMALL}
                  showUsername={false}
                />
              </View>
            );
          },
        }}
      />

    </Tabs>
  );
}