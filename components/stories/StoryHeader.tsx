import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { X, Volume2, VolumeX, MoreHorizontal } from 'lucide-react-native';

interface StoryHeaderProps {
  avatar: string;
  username: string;
  muted: boolean;
  onMuteToggle: () => void;
  onMore: () => void;
  onExit: () => void;
  onProfilePress?: () => void; // New prop for profile navigation
}

export default function StoryHeader({ 
  avatar, 
  username, 
  muted, 
  onMuteToggle, 
  onMore, 
  onExit,
  onProfilePress
}: StoryHeaderProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity 
        style={styles.leftSection} 
        onPress={onProfilePress}
        activeOpacity={0.7}
      >
        <Image source={{ uri: avatar }} style={styles.avatar} contentFit="cover" />
        <Text style={styles.username}>{username}</Text>
      </TouchableOpacity>
      
      <View style={styles.rightSection}>
        <TouchableOpacity onPress={onMuteToggle} style={styles.iconButton}>
          {muted ? (
            <VolumeX size={24} color="white" />
          ) : (
            <Volume2 size={24} color="white" />
          )}
        </TouchableOpacity>
        
        <TouchableOpacity onPress={onMore} style={styles.iconButton}>
          <MoreHorizontal size={24} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={onExit} style={styles.iconButton}>
          <X size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 80,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
  },
  username: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  iconButton: {
    padding: 4,
  },
});