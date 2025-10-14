import React, { useRef, useEffect } from 'react';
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
export const UpvoteIcon: React.FC<{ active?: boolean; isSuperVote?: boolean; size?: number }> = ({ active = false, isSuperVote = false, size = 24 }) => {
  return (
    <View style={[styles.iconContainer, active && styles.activeUpvoteContainer]}>
      {/* Use your custom SVG design directly */}
      <Svg 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill={active ? '#FE2C55' : 'white'}
      >
        {/* Your custom upvote design */}
        <Path d="M1.6515 12.7739H2.44735C3.99531 12.7739 5.28911 13.9516 5.43415 15.4928L5.93186 20.7811C6.0769 22.3222 7.37071 23.5 8.91866 23.5H14.894C16.4753 23.5 17.7852 22.2725 17.8877 20.6945L18.22 15.5794C18.3225 14.0014 19.6323 12.7739 21.2137 12.7739H22.3839C22.6065 12.7738 22.8242 12.6986 23.0108 12.5575C23.0449 12.5318 23.0776 12.504 23.109 12.4744C23.3963 12.2032 23.5452 11.7824 23.4793 11.3928C23.4688 11.3303 23.4542 11.2728 23.4355 11.226C23.3499 10.9974 23.2439 10.7412 23.0949 10.5485L14.1367 1.16999C13.2836 0.276625 10.7241 0.276712 9.96233 1.16999L0.795712 10.5361C0.646773 10.7287 0.548982 10.9675 0.514169 11.2234C0.479357 11.4794 0.509017 11.7416 0.599559 11.9784C0.690101 12.2151 0.837646 12.4163 1.02434 12.5574C1.21103 12.6986 1.42887 12.7738 1.6515 12.7739ZM8.16264 9.611C8.64206 9.06003 9.28863 8.75109 9.96233 8.75109C10.636 8.75109 11.2826 9.06003 11.762 9.611V9.611C11.8982 9.76671 12.141 9.76702 12.2769 9.611V9.611C12.7565 9.05995 13.4033 8.75098 14.0771 8.75098C14.751 8.75098 15.3978 9.05995 15.8774 9.611C16.1153 9.87746 16.3046 10.1971 16.4339 10.5507C16.5632 10.9044 16.6299 11.2847 16.6299 11.6691C16.6299 12.0534 16.5632 12.4338 16.4339 12.7874C16.3046 13.1411 16.1153 13.4607 15.8774 13.7272L14.2781 15.5555C13.0828 16.922 10.9573 16.922 9.762 15.5555L8.16264 13.7272C7.9247 13.4607 7.73541 13.1411 7.60612 12.7874C7.47682 12.4338 7.41018 12.0534 7.41018 11.6691C7.41018 11.2847 7.47682 10.9044 7.60612 10.5507C7.73541 10.1971 7.9247 9.87746 8.16264 9.611Z" fill={active ? '#FE2C55' : 'white'} />
      </Svg>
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
};

// Bare upvote icon without container - for search postcards
export const BareUpvoteIcon: React.FC<{ active?: boolean; size?: number }> = ({ active = false, size = 20 }) => {
  return (
    /* Use your custom SVG design directly */
    <Svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill={active ? '#FE2C55' : '#FFFFFF'}
    >
      {/* Your custom upvote design */}
      <Path d="M1.6515 12.7739H2.44735C3.99531 12.7739 5.28911 13.9516 5.43415 15.4928L5.93186 20.7811C6.0769 22.3222 7.37071 23.5 8.91866 23.5H14.894C16.4753 23.5 17.7852 22.2725 17.8877 20.6945L18.22 15.5794C18.3225 14.0014 19.6323 12.7739 21.2137 12.7739H22.3839C22.6065 12.7738 22.8242 12.6986 23.0108 12.5575C23.0449 12.5318 23.0776 12.504 23.109 12.4744C23.3963 12.2032 23.5452 11.7824 23.4793 11.3928C23.4688 11.3303 23.4542 11.2728 23.4355 11.226C23.3499 10.9974 23.2439 10.7412 23.0949 10.5485L14.1367 1.16999C13.2836 0.276625 10.7241 0.276712 9.96233 1.16999L0.795712 10.5361C0.646773 10.7287 0.548982 10.9675 0.514169 11.2234C0.479357 11.4794 0.509017 11.7416 0.599559 11.9784C0.690101 12.2151 0.837646 12.4163 1.02434 12.5574C1.21103 12.6986 1.42887 12.7738 1.6515 12.7739ZM8.16264 9.611C8.64206 9.06003 9.28863 8.75109 9.96233 8.75109C10.636 8.75109 11.2826 9.06003 11.762 9.611V9.611C11.8982 9.76671 12.141 9.76702 12.2769 9.611V9.611C12.7565 9.05995 13.4033 8.75098 14.0771 8.75098C14.751 8.75098 15.3978 9.05995 15.8774 9.611C16.1153 9.87746 16.3046 10.1971 16.4339 10.5507C16.5632 10.9044 16.6299 11.2847 16.6299 11.6691C16.6299 12.0534 16.5632 12.4338 16.4339 12.7874C16.3046 13.1411 16.1153 13.4607 15.8774 13.7272L14.2781 15.5555C13.0828 16.922 10.9573 16.922 9.762 15.5555L8.16264 13.7272C7.9247 13.4607 7.73541 13.1411 7.60612 12.7874C7.47682 12.4338 7.41018 12.0534 7.41018 11.6691C7.41018 11.2847 7.47682 10.9044 7.60612 10.5507C7.73541 10.1971 7.9247 9.87746 8.16264 9.611Z" fill={active ? '#FE2C55' : '#FFFFFF'} />
    </Svg>
  );
};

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
    {Platform.OS === 'android' ? (
      // Android fallback - use Bookmark icon from lucide
      <Bookmark
        size={24}
        color={active ? '#43086D' : 'white'}
        fill={active ? '#43086D' : 'none'}
        strokeWidth={2}
      />
    ) : (
      // Web/iOS - use external image
      <Image
        source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Save%20Icon%20-%20Action%20bar-uLNIGR1cH3vCvaZauDZ6eA9RtbNh8m.svg' }}
        style={[
          styles.customIcon
        ]}
        tintColor={active ? '#43086D' : undefined}
        resizeMode="contain"
        onError={() => {
          console.log('⚠️ Save icon failed to load from external URL');
        }}
      />
    )}
  </View>
);

export const FollowIcon: React.FC<{ active?: boolean, size?: number, color?: string, strokeWidth?: number }> = 
  ({ active = false, size = 24, color = 'white', strokeWidth = 2 }) => (
  <View style={[styles.followIconContainer, active && styles.activeFollowContainer]}>
    {Platform.OS === 'android' ? (
      // Android fallback - use UserPlus icon from lucide
      <UserPlus
        size={size}
        color={active ? '#FE2C55' : color}
        strokeWidth={strokeWidth}
      />
    ) : (
      // Web/iOS - use external image
      <Image
        source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/follow%20icon-SQtzPpyMDTdtwCCC601O2HzxWCknrp.svg' }}
        style={[
          styles.followCustomIcon, 
          { width: size, height: size }
        ]}
        tintColor={active ? '#FE2C55' : color}
        resizeMode="contain"
        onError={() => {
          console.log('⚠️ Follow icon failed to load from external URL');
        }}
      />
    )}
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
});