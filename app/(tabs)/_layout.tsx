import React from 'react';
import { View, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { Home, Search, Users, Plus } from 'lucide-react-native';
import { responsiveSizes } from '../../utils/screenUtils';
import CoatHangerIcon from '../../components/ui/CoatHangerIcon';

export default function TabLayout() {
  // 🔒 LOCKED TAB BAR CONFIGURATION - DO NOT MODIFY
  // This tab bar is locked with exactly 5 visible tabs: Home, Search, Upload, Community, Wardrobe
  // History tab exists but is hidden (href: null) - accessed via Search screen only
  // Profile tab removed - accessed via profile icon in home screen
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
              <Plus 
                size={18} 
                color={focused ? '#ffffff' : '#8B5CF6'} 
                strokeWidth={2.5} // Slightly thicker for better visibility
              />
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
        name="wardrobe"
        options={{
          title: 'Wardrobe',
          tabBarIcon: ({ color, size }) => (
            <CoatHangerIcon size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          href: null, // This hides the tab from the tab bar
          title: 'History',
        }}
      />
      <Tabs.Screen
        name="your-profile"
        options={{
          href: null, // This hides the tab from the tab bar
          title: 'Profile',
        }}
      />

    </Tabs>
  );
}