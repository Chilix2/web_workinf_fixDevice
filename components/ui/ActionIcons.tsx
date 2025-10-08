import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Animated, Platform } from 'react-native';
import { MessageCircle, Bookmark, UserPlus, Home, Search, Users, Plus, Megaphone, Heart, ArrowBigDownDash } from 'lucide-react-native';
import Svg, { Path } from 'react-native-svg';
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
export const UpvoteIcon: React.FC<{ active?: boolean; isSuperVote?: boolean; size?: number }> = ({ active = false, isSuperVote = false, size = 24 }) => (
  <View style={[styles.iconContainer, active && styles.activeUpvoteContainer]}>
    <Image
      source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/upvote-LgsHILlTYLkORsHkdCLqBcds5uaXrw.svg' }}
      style={[
        styles.upvoteIcon,
        { width: size, height: size },
        active && styles.activeUpvoteGlow
      ]}
      tintColor={active ? '#FE2C55' : undefined}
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

// Bare upvote icon without container - for search postcards
export const BareUpvoteIcon: React.FC<{ active?: boolean; size?: number }> = ({ active = false, size = 20 }) => (
  <Image
    source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/upvote-LgsHILlTYLkORsHkdCLqBcds5uaXrw.svg' }}
    style={[
      {
        width: size,
        height: size,
      },
      active && styles.activeUpvoteGlow
    ]}
    tintColor={active ? '#FE2C55' : '#FFFFFF'}
    resizeMode="contain"
  />
);

export const DownvoteIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
    <ArrowBigDownDash
      size={24}
      color={active ? '#5AB0F6' : 'white'}
      fill={active ? '#5AB0F6' : 'none'}
      strokeWidth={2.5} // Thicker stroke for visibility
    />
  </View>
);

export const CommentIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
    <MessageCircle
      size={24}
      color={active ? '#FE2C55' : 'white'}
      fill={active ? '#FE2C55' : 'none'}
      strokeWidth={2.5} // Thicker stroke for visibility
    />
  </View>
);


export const ShareIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
    <Svg 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill={active ? '#43086D' : 'white'}
      stroke={active ? '#43086D' : 'white'}
      strokeWidth="0.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M17.212 2.237a.75.75 0 0 0-1.423-.474l-.75 2.249a.75.75 0 0 0 1.423.474zm4.568-.017a.75.75 0 0 1 0 1.06l-2.5 2.5a.75.75 0 1 1-1.06-1.06l2.5-2.5a.75.75 0 0 1 1.06 0M9.076 4.318a2.325 2.325 0 0 1 3.795-.577l7.006 7.506a2.325 2.325 0 0 1-.758 3.712l-3.42 1.516a4 4 0 0 1-7.314 3.24l-1.417.628a1.8 1.8 0 0 1-1.964-.336L3.565 18.65a1.8 1.8 0 0 1-.387-2.091zm.682 14.789a2.5 2.5 0 0 0 4.569-2.024zm2.016-14.342a.825.825 0 0 0-1.346.204L4.53 17.21a.3.3 0 0 0 .064.349l1.439 1.356a.3.3 0 0 0 .327.056l12.151-5.383a.825.825 0 0 0 .27-1.317zM19 8.249a.75.75 0 0 1 .75-.75h2a.75.75 0 0 1 0 1.5h-2a.75.75 0 0 1-.75-.75" />
    </Svg>
  </View>
);

export const SaveIcon: React.FC<{ active?: boolean }> = ({ active = false }) => (
  <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
    <Image
      source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Save%20Icon%20-%20Action%20bar-uLNIGR1cH3vCvaZauDZ6eA9RtbNh8m.svg' }}
      style={[
        styles.customIcon
      ]}
      tintColor={active ? '#43086D' : undefined}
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
        { width: size, height: size }
      ]}
      tintColor={active ? '#FE2C55' : color}
      resizeMode="contain"
    />
  </View>
);

// Generic Action Button Component
interface ActionButtonProps {
  icon: React.ReactNode;
  count: string | number;
  onPress: (event?: any) => void;
  active?: boolean;
  isSuperVote?: boolean;
  enableParticles?: boolean;
  particleType?: 'popcorn' | 'fire';
}

export const ActionButton: React.FC<ActionButtonProps> = ({ 
  icon, 
  count, 
  onPress, 
  active, 
  isSuperVote = false, 
  enableParticles = false,
  particleType = 'popcorn'
}) => {

  const handlePress = (event?: any) => {
    onPress(event);
  };

  return (
    <TouchableOpacity 
      style={styles.actionButton} 
      onPress={handlePress}
      activeOpacity={0.7}
      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
    >
      <View style={[styles.actionIconContainer, active && styles.actionIconContainerActive]}>
        {icon}
      </View>
      <Text style={[
        styles.actionButtonText, 
        active && styles.actionButtonTextActive, 
        isSuperVote && styles.superVoteText
      ]}>
        {typeof count === 'number' ? formatSocialNumber(count) : count}
      </Text>
    </TouchableOpacity>
  );
};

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

export const PlaybackSpeedBold: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path fill="#ffffff" d="M9.608 1.517c.77-.175 1.57-.267 2.392-.267c5.937 0 10.75 4.813 10.75 10.75S17.937 22.75 12 22.75c-.822 0-1.622-.092-2.392-.267a.75.75 0 1 1 .332-1.463a9.25 9.25 0 1 0 0-18.04a.75.75 0 1 1-.332-1.463M7.314 3.132a.75.75 0 0 1-.235 1.034A9.303 9.303 0 0 0 4.166 7.08a.75.75 0 0 1-1.27-.8A10.803 10.803 0 0 1 6.28 2.897a.75.75 0 0 1 1.035.235M2.98 9.94a.75.75 0 1 0-1.463-.332c-.175.77-.267 1.57-.267 2.392c0 .822.092 1.622.267 2.393a.75.75 0 0 0 1.463-.333A9.283 9.283 0 0 1 2.75 12c0-.709.08-1.398.23-2.06m.152 6.746a.75.75 0 0 1 1.034.235a9.302 9.302 0 0 0 2.913 2.913a.75.75 0 0 1-.8 1.27a10.804 10.804 0 0 1-3.382-3.383a.75.75 0 0 1 .235-1.035" />
    <Path fill="#ffffff" d="M15.414 10.941c.781.462.781 1.656 0 2.118l-4.72 2.787C9.934 16.294 9 15.71 9 14.786V9.214c0-.924.934-1.507 1.694-1.059z" />
  </Svg>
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
    width: 32, // Match TikTok icon size
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 2, // Match other action icons
  },
  followCustomIcon: {
    width: 27,
    height: 26,
  },
  activeFollowContainer: {
    transform: [{ scale: 1.01 }], // Minimal scale - approximately 4px increase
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
    fontWeight: '700', // Bolder for better visibility
    textAlign: 'center',
    // Multiple text shadows for Instagram-style visibility
    textShadowColor: 'rgba(0, 0, 0, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
    // Additional styling for visibility
    letterSpacing: 0.2,
  },
  actionIconContainerActive: {
    backgroundColor: 'rgba(254, 44, 85, 0.1)', // Subtle red background when active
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
  iconWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  particleContainer: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    zIndex: 10,
  },
  popcornParticle: {
    position: 'absolute',
    width: 12,
    height: 12,
    backgroundColor: '#FFD700',
    borderRadius: 6,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 15,
    borderWidth: 2,
    borderColor: '#FF0000', // Red border for visibility
  },
  fireParticle: {
    position: 'absolute',
    width: 10,
    height: 16,
    backgroundColor: '#FF6B35',
    borderRadius: 5,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 20,
    borderWidth: 2,
    borderColor: '#00FF00', // Green border for visibility
  },
});