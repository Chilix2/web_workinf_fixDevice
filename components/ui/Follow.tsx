import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Heart } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';

type FollowProps = {
  userId: string;
  onFollow?: (userId: string, isFollowing: boolean) => void;
};

export default function Follow({ userId, onFollow }: FollowProps) {
  const [isFollowing, setIsFollowing] = useState(false);

  const handlePress = () => {
    setIsFollowing(!isFollowing);
    onFollow?.(userId, !isFollowing);
  };

  return (
    <TouchableOpacity 
      style={[styles.container, isFollowing && styles.following]} 
      onPress={handlePress}
    >
      <Heart 
        size={24} 
        color="white"
        fill={isFollowing ? '#EF4444' : 'transparent'}
      />
      <Text style={styles.text}>Follow</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 52,
    height: 52,
    backgroundColor: activeTheme.colors.primary,
    borderRadius: 26,
    marginTop: 10,
  },
  following: {
    backgroundColor: '#EF4444',
  },
  text: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});