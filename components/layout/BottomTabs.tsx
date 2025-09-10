import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import TabIcon from '../ui/TabIcon';
import { activeTheme } from '../../constants/themes';

export default function BottomTabs() {
  const tabBarStyle = useMemo(() => ({
    backgroundColor: activeTheme.colors.background,
    borderTopColor: activeTheme.colors.border,
    height: 78,
    paddingBottom: 25,
    paddingTop: 5,
  }), []);

  const screenOptions = useMemo(() => ({
    headerShown: false,
    tabBarShowLabel: false,
    tabBarActiveTintColor: activeTheme.colors.primary,
    tabBarInactiveTintColor: activeTheme.colors.subtext,
    tabBarStyle: tabBarStyle,
  }), [tabBarStyle]);

  return (
    <Tabs screenOptions={screenOptions}>
      <Tabs.Screen
        name="home"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <TabIcon route="home" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <TabIcon route="explore" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="upload"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <TabIcon route="upload" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <TabIcon route="chat" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <TabIcon route="community" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 78,
    paddingBottom: 25,
    paddingTop: 5,
  },
});