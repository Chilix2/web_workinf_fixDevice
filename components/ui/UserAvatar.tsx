import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { useTheme } from '../../hooks/useTheme';
import Svg, { Circle, Rect, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { getUserStoryPresence, getStoryRingColors } from '../../utils/storyPresence';

interface UserAvatarProps {
  user: {
    id?: string;
    username: string;
    avatar: string;
    name?: string;
    isDesigner?: boolean;
    isVerified?: boolean;
    isCurrentUser?: boolean;
    isCloseFriend?: boolean;
  };
  size?: number;
  showStoryRing?: boolean;
  storyStatus?: 'none' | 'unseen' | 'partial' | 'seen';
  showAddButton?: boolean;
  onPress?: () => void;
  onAddStory?: () => void;
  style?: any;
  imageStyle?: any;
  showUsername?: boolean;
  usernameStyle?: any;
  containerStyle?: any;
  compact?: boolean; // For mini story mode - removes extra spacing and padding
}

export function UserAvatar({
  user,
  size = 70,
  showStoryRing = true,
  storyStatus = 'none',
  showAddButton = false,
  onPress,
  onAddStory,
  style,
  imageStyle,
  showUsername = false,
  usernameStyle,
  containerStyle,
  compact = false,
}: UserAvatarProps) {
  const { theme } = useTheme();
  
  // Get dynamic story presence if not explicitly provided
  const dynamicStoryPresence = user.id ? getUserStoryPresence(user.id, user.username) : null;
  const effectiveStoryStatus = storyStatus !== 'none' ? storyStatus : (dynamicStoryPresence?.storyStatus || 'none');
  
  // Ring colors based on status and friend type using story presence logic
  const ringColors = getStoryRingColors(effectiveStoryStatus, user.isCloseFriend);

  // For "Your Story", make the image itself larger for better visibility
  const effectiveSize = user.isCurrentUser ? size * 1.1 : size;

  // Determine if avatar should be round or square
  const isRound = !user.isDesigner || user.isCurrentUser;
  const imageBorderRadius = isRound ? effectiveSize / 2 : 8;
  
  const renderAvatar = () => {
    if (effectiveStoryStatus !== 'none' && showStoryRing) {
      // Mathematical Instagram/TikTok story ring structure with SVG
      const D = effectiveSize; // Image diameter
      const R = 2.5; // Ring thickness
      const G = 3; // Gap width
      const O = D + 2 * (R + G); // Outer container diameter
      
      const imageRadius = isRound ? D / 2 : 6;
      const svgCenter = O / 2; // SVG center point
      const strokeRadius = svgCenter - (R / 2); // Radius for stroke center line
      
      // Generate unique gradient ID for this instance
      const gradientId = `storyGradient_${user.id || Math.random()}`;
      
      return (
        <View style={{
          width: O,
          height: O,
          backgroundColor: 'transparent', // Container is transparent
          alignItems: 'center',
          justifyContent: 'center',
        }}>
          {/* SVG Ring - True donut with gradient stroke */}
          <Svg
            width={O}
            height={O}
            style={{ position: 'absolute' }}
          >
            <Defs>
              <SvgLinearGradient id={gradientId} x1="90%" y1="25%" x2="10%" y2="75%">
                {ringColors.map((color, index) => (
                  <Stop
                    key={index}
                    offset={`${(index / Math.max(1, ringColors.length - 1)) * 100}%`}
                    stopColor={typeof color === 'string' ? color : '#C0C0C0'}
                  />
                ))}
              </SvgLinearGradient>
            </Defs>
            {isRound ? (
              <Circle
                cx={svgCenter}
                cy={svgCenter}
                r={strokeRadius}
                stroke={`url(#${gradientId})`}
                strokeWidth={R}
                fill="transparent" // True transparent - no fill, only stroke
              />
            ) : (
              <Rect
                x={R / 2}
                y={R / 2}
                width={O - R}
                height={O - R}
                rx={12}
                ry={12}
                stroke={`url(#${gradientId})`}
                strokeWidth={R}
                fill="transparent" // True transparent - no fill, only stroke
              />
            )}
          </Svg>
          
          {/* Image Container - Clip mask */}
          <View style={{
            width: D,
            height: D,
            borderRadius: imageRadius, // Circle for users, square for designers
            overflow: 'hidden', // Clip mask
            backgroundColor: 'transparent',
          }}>
            {/* Profile Image - Cover */}
            <FastImage
              source={{ 
                uri: user.avatar,
                priority: FastImage.priority.high,
                cache: FastImage.cacheControl.immutable
              }}
              style={{
                width: D,
                height: D,
              }}
              resizeMode={FastImage.resizeMode.cover}
            />
          </View>
        </View>
      );
    } else {
      // NO STORY - Clean image only
      return (
        <View
          style={{
            width: effectiveSize,
            height: effectiveSize,
            borderRadius: imageBorderRadius,
            overflow: 'hidden',
          }}
        >
          <FastImage
            source={{ 
              uri: user.avatar,
              priority: FastImage.priority.normal,
              cache: FastImage.cacheControl.immutable
            }}
            style={{
              width: effectiveSize,
              height: effectiveSize,
            }}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      );
    }
  };
  
  // Mathematical container size calculation
  const D = effectiveSize; // Image diameter
  const R = 2.5; // Ring thickness
  const G = 3; // Gap width
  const containerSize = (effectiveStoryStatus !== 'none' && showStoryRing) ? D + 2 * (R + G) : effectiveSize;
  
  return (
    <View style={[containerStyle]}>
      <View style={[
        { 
          alignItems: 'center', 
          width: compact ? size : 88 // Use size for compact mode, 88 for normal mode
        }, 
        style
      ]}>
        <View style={{ 
          position: 'relative',
          height: containerSize, // Match container height to active story ring size
          justifyContent: 'center', // Center all avatars
          paddingTop: (user.isCurrentUser && effectiveStoryStatus === 'none' && !compact) ? 3 : 0, // Slight offset for "Your Story" when no ring
        }}>
          {renderAvatar()}
          
          {/* Add Story Button - Only show when current user has no stories */}
          {showAddButton && user.isCurrentUser && effectiveStoryStatus === 'none' && onAddStory && (
            <TouchableOpacity
              onPress={onAddStory}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Add your story"
              accessibilityHint="Double tap to create a new story"
              style={{
                position: 'absolute',
                bottom: compact ? -2 : -2, // Positioned at bottom edge like TikTok
                right: compact ? -2 : -2, // Positioned at right edge like TikTok
                width: compact ? 28 : 32, // Increased size for better touch target
                height: compact ? 28 : 32, // Increased size for better touch target
                borderRadius: compact ? 14 : 16, // Half of width/height
                backgroundColor: '#833AB4', // Reverted to our purple color
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 2,
                borderColor: '#FFFFFF',
                zIndex: 10,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.25,
                shadowRadius: 3.84,
                elevation: 5, // Android shadow
              }}
              activeOpacity={0.7}
            >
              <Text style={{
                color: '#FFFFFF',
                fontSize: compact ? 14 : 16, // Increased font size
                fontWeight: '700',
                lineHeight: compact ? 14 : 16, // Match fontSize for perfect centering
              }}>+</Text>
            </TouchableOpacity>
          )}
        </View>
        
        {/* Username - Always visible when showUsername is true */}
        {showUsername && (
          <View style={{
            position: 'relative',
            zIndex: 10, // Lower z-index, just above StoryBar content
            elevation: 10, // Android elevation
            marginTop: 5, // Instagram's actual minimal spacing between avatar and username
          }}>
            <Text
              style={[
                styles.username,
                { 
                  color: '#FFFFFF', // Force white color for visibility
                  fontSize: 12,
                  textAlign: 'center',
                  fontWeight: '500',
                },
                usernameStyle,
              ]}
              numberOfLines={1}
            >
              {user.isCurrentUser ? 'Your story' : (user.username || user.name || 'No username')}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  username: {
    fontSize: 12, // Slightly larger for better visibility
    marginTop: 8, // More space from avatar
    textAlign: 'center',
    width: 80,
    fontWeight: '500', // Slightly bolder
    // Color is set dynamically in the component
    backgroundColor: 'transparent', // Ensure no background blocking
    zIndex: 1000, // High z-index
  },
});

export default UserAvatar;