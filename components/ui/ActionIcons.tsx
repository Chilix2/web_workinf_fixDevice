import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { MessageCircle, Bookmark, UserPlus, Home, Search, Users, Plus, Megaphone, Heart, ArrowBigDownDash } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';

// Format numbers for display (e.g., 1234 -> 1.2K)
const formatSocialNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return num.toString();
};

// Action Button Icons with custom styling
export const UpvoteIcon: React.FC<{ active?: boolean; isSuperVote?: boolean }> = ({ active = false, isSuperVote = false }) => (
  <View style={[styles.iconContainer, active && styles.activeUpvoteContainer]}>
    <Image
      source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/upvote-LgsHILlTYLkORsHkdCLqBcds5uaXrw.svg' }}
      style={[
        styles.upvoteIcon,
        active && { tintColor: '#FE2C55' },
        active && styles.activeUpvoteGlow
      ]}
      resizeMode="contain"
    />
    {isSuperVote && (
      <View style={styles.fireAnimationContainer}>
        <View style={[styles.fireParticle, styles.fire1]} />
        <View style={[styles.fireParticle, styles.fire2]} />
        <View style={[styles.fireParticle, styles.fire3]} />
        <View style={[styles.fireParticle, styles.fire4]} />
        <View style={[styles.fireParticle, styles.fire5]} />
        <View style={[styles.fireParticle, styles.fire6]} />
      </View>
    )}
  </View>
);

export const DownvoteIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
    <ArrowBigDownDash
      size={24}
      color={active ? '#5AB0F6' : 'white'}
      fill={active ? '#5AB0F6' : 'none'}
      style={active && styles.activeIconShadow}
    />
  </View>
);

export const CommentIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
    <MessageCircle
      size={24}
      color={active ? '#FE2C55' : 'white'}
      fill={active ? '#FE2C55' : 'none'}
      style={active && styles.activeIconShadow}
    />
  </View>
);

export const ShareIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
    <Image
      source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Save%20Icon%20-%20Action%20bar-uLNIGR1cH3vCvaZauDZ6eA9RtbNh8m.svg' }}
      style={[
        styles.customIcon, 
        active && styles.activeIconShadow,
        active && { tintColor: '#43086D' }
      ]}
      resizeMode="contain"
    />
  </View>
);

export const SaveIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
    <Image
      source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Save%20Icon%20-%20Action%20bar-uLNIGR1cH3vCvaZauDZ6eA9RtbNh8m.svg' }}
      style={[styles.customIcon, active && styles.activeIconShadow]}
      resizeMode="contain"
    />
  </View>
);

export const FollowIcon: React.FC<{ active?: boolean, size?: number, color?: string, strokeWidth?: number }> = 
  ({ active = false, size = 24, color = 'white', strokeWidth = 2 }) => (
  <View style={[styles.followIconContainer, active && styles.activeFollowContainer]}>
    <Image
      source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/follow%20icon-SQtzPpyMDTdtwCCC601O2HzxWCknrp.svg' }}
      style={[
        styles.followCustomIcon, 
        { width: size, height: size },
        active && styles.activeFollowIconShadow,
        active && { tintColor: '#FE2C55' },
        { tintColor: color }
      ]}
      resizeMode="contain"
    />
  </View>
);

// Generic Action Button Component
interface ActionButtonProps {
  icon: React.ReactNode;
  count: string | number;
  onPress: () => void;
  active?: boolean;
  isSuperVote?: boolean;
}

export const ActionButton: React.FC<ActionButtonProps> = ({ icon, count, onPress, active, isSuperVote = false }) => (
  <TouchableOpacity style={styles.actionButton} onPress={onPress}>
    <View style={styles.actionIconContainer}>
      {icon}
    </View>
    <Text style={[styles.actionButtonText, active && styles.actionButtonTextActive, isSuperVote && styles.superVoteText]}>
      {typeof count === 'number' ? formatSocialNumber(count) : count}
    </Text>
  </TouchableOpacity>
 );

// Navigation Icons
export const HomeIcon: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = 'white' }) => (
  <Home size={size} color={color} />
);

export const SearchIcon: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = 'white' }) => (
  <Search size={size} color={color} />
);

export const CommunityIcon: React.FC<{ size?: number; color?: string }> = ({ size = 28, color = 'white' }) => (
  <Users size={size} color={color} />
);

export const UploadIcon: React.FC<{ size?: number; color?: string }> = ({ size = 20, color = 'white' }) => (
  <Plus size={size} color={color} />
);

const styles = StyleSheet.create({
  iconContainer: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customIcon: {
    width: 24,
    height: 24,
  },
  upvoteIcon: {
    width: 24,
    height: 24,
  },
  activeIconContainer: {
    transform: [{ scale: 1.1 }],
    shadowColor: activeTheme.colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 6,
  },
  activeUpvoteContainer: {
    transform: [{ scale: 1.1 }],
  },
  activeUpvoteGlow: {
    shadowColor: '#FE2C55',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 8,
  },
  shareIconContainer: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeShareContainer: {
    transform: [{ scale: 1.1 }],
  },
  shareIconPath: {
    width: 24,
    height: 24,
    backgroundColor: 'white',
    borderRadius: 2,
  },
  fireAnimationContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    top: -10,
    left: 0,
  },
  fireParticle: {
    position: 'absolute',
    width: 3,
    height: 6,
    backgroundColor: '#FF6B35',
    borderRadius: 1.5,
    shadowColor: '#FE2C55',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 6,
  },
  fire1: {
    top: -8,
    left: '45%',
    backgroundColor: '#FF4500',
    transform: [{ rotate: '10deg' }],
  },
  fire2: {
    top: -6,
    left: '55%',
    backgroundColor: '#FF6B35',
    transform: [{ rotate: '-15deg' }],
  },
  fire3: {
    top: -10,
    left: '35%',
    backgroundColor: '#FE2C55',
    transform: [{ rotate: '20deg' }],
  },
  fire4: {
    top: -4,
    left: '65%',
    backgroundColor: '#FF8C00',
    transform: [{ rotate: '-10deg' }],
  },
  fire5: {
    top: -12,
    left: '50%',
    backgroundColor: '#FF0000',
    transform: [{ rotate: '5deg' }],
  },
  fire6: {
    top: -7,
    left: '40%',
    backgroundColor: '#FF4500',
    transform: [{ rotate: '-25deg' }],
  },
  followIconContainer: {
    width: 27,
    height: 26,
    justifyContent: 'center',
    alignItems: 'center',
  },
  followCustomIcon: {
    width: 27,
    height: 26,
  },
  activeFollowContainer: {
    transform: [{ scale: 1.01 }], // Minimal scale - approximately 4px increase
  },
  activeFollowIconShadow: {
    shadowColor: '#FE2C55',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 10,
  },
  activeIconShadow: {
    shadowColor: activeTheme.colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 8,
    elevation: 8,
  },
  actionButton: {
    alignItems: 'center',
    marginVertical: 0, // Remove extra margin for TikTok spacing
    width: 48, // TikTok button width
    height: 48, // TikTok button height
    justifyContent: 'center',
  },
  actionIconContainer: {
    marginBottom: 2, // Reduced spacing between icon and text
    width: 32, // TikTok icon size
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 11, // TikTok text size
    fontWeight: '600',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  actionButtonTextActive: {
    color: '#FE2C55',
    textShadowColor: 'rgba(254, 44, 85, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  superVoteText: {
    color: '#FE2C55',
    fontWeight: '700',
    textShadowColor: '#FE2C55',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 4,
  },
});