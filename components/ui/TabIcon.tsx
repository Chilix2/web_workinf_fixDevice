import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Home, Search, Plus, User, Users } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';
import { users } from '../../constants/mockData';

type TabIconProps = {
  route: string;
  focused: boolean;
};

const TabIcon: React.FC<TabIconProps> = ({ route, focused }) => {
  const color = focused ? activeTheme.colors.primary : activeTheme.colors.subtext;
  const iconSize = focused ? 32 : 28; // Bigger when active
  const uploadSize = focused ? 20 : 18; // Smaller upload icon

  if (route === 'upload') {
    return (
      <View style={[
        styles.uploadContainer, 
        focused && styles.uploadContainerFocused,
        focused && styles.uploadContainerActive
      ]}>
        <Plus size={uploadSize} color={focused ? 'white' : activeTheme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, focused && styles.containerActive]}>
      {route === 'home' && <Home size={iconSize} color={color} />}
      {route === 'search' && <Search size={iconSize} color={color} />}
      {route === 'your-profile' && (
        <View style={[
          styles.avatarContainer, 
          focused && styles.avatarContainerFocused,
          focused && styles.avatarContainerActive
        ]}>
          <Image
            source={{ uri: users[0]?.avatar || 'https://via.placeholder.com/28' }}
            style={[styles.avatar, focused && styles.avatarActive]}
          />
        </View>
      )}
      {route === 'community' && <Users size={iconSize} color={color} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  containerActive: {
    transform: [{ scale: 1.1 }],
  },
  uploadContainer: {
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: activeTheme.colors.primary,
    borderRadius: 18, // Perfect circle
    width: 36, // Match avatar size exactly
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 0, // Remove negative margin for proper alignment
    marginTop: 0, // Ensure no top margin
  },
  uploadContainerFocused: {
    backgroundColor: activeTheme.colors.primary,
  },
  uploadContainerActive: {
    transform: [{ scale: 1.15 }],
  },
  avatarContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
  },
  avatarContainerFocused: {
    borderWidth: 2,
    borderColor: activeTheme.colors.primary,
  },
  avatarContainerActive: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  avatarActive: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
});

export default TabIcon;