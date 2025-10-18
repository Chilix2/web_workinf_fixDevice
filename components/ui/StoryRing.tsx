import React, { useEffect, useState } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { getProfileImageStyle, getStoryRingStyle } from '../../utils/profileImageUtils';
import { activeTheme } from '../../constants/themes';
import { hasActiveStory, User } from '../../constants/mockData';
import { getAllStoryCreators } from '../../constants/mockStoryData';
import { 
  getUserStoryStatus, 
  addStatusChangeListener, 
  removeStatusChangeListener,
  initializeStoryStatusManager,
  updateUserStoryCount,
  StoryStatus
} from '../../utils/storyStatusManager';

// Define types locally
type StoryRingStatus = 'none' | 'unseen' | 'partial' | 'seen';

interface StoryRingProps {
  user: User;
  size?: number;
  showUsername?: boolean;
  onPress?: () => void;
}

// Enhanced story status function using centralized manager
const getStoryStatus = async (userId: string): Promise<StoryRingStatus> => {
  try {
    await initializeStoryStatusManager();
    
    // Check if user has active stories
    if (hasActiveStory(userId)) {
      // Get story creators to update story count
      const storyCreators = getAllStoryCreators();
      const userStories = storyCreators.find(creator => creator.id === userId);
      
      if (userStories && userStories.stories.length > 0) {
        // Update story count in manager
        await updateUserStoryCount(userId, userStories.stories.length);
        
        // Get status from centralized manager
        return getUserStoryStatus(userId) as StoryRingStatus;
      }
    }
    return 'none';
  } catch (error) {
    console.error('Error getting story status:', error);
    return 'none';
  }
};

const StoryRing: React.FC<StoryRingProps> = ({ 
  user, 
  size = 50, 
  showUsername = false, 
  onPress 
}) => {
  const [storyStatus, setStoryStatus] = useState<StoryRingStatus>('none');
  const imageStyle = getProfileImageStyle(user, size);
  const ringStyle = getStoryRingStyle(user, size, storyStatus === 'unseen');

  // Initialize and load story status
  useEffect(() => {
    const loadStoryStatus = async () => {
      const status = await getStoryStatus(user.id);
      setStoryStatus(status);
    };
    
    loadStoryStatus();
    
    // Listen for status changes
    const handleStatusChange = (userId: string, newStatus: StoryStatus) => {
      if (userId === user.id) {
        console.log('🔄 StoryRing: Status updated for', userId, ':', newStatus);
        setStoryStatus(newStatus as StoryRingStatus);
      }
    };
    
    addStatusChangeListener(handleStatusChange);
    
    return () => {
      removeStatusChangeListener(handleStatusChange);
    };
  }, [user.id]);
  
  const getRingColors = () => {
    switch (storyStatus) {
      case 'unseen':
        // Instagram gradient: orange → pink → purple
        return ['#F58529', '#DD2A7B', '#8134AF'] as const;
      case 'partial':
        // Same as unseen for active stories
        return ['#F58529', '#DD2A7B', '#8134AF'] as const;
      case 'seen':
        // Gray ring for viewed stories
        return ['#8E8E8E', '#8E8E8E'] as const;
      case 'none':
      default:
        return ['transparent', 'transparent'] as const; // No ring for users without stories
    }
  };

  const renderContent = () => (
    <View style={[styles.container, { width: ringStyle.width, height: ringStyle.height }]}>
      {storyStatus !== 'none' ? (
        <LinearGradient
          colors={getRingColors()}
          style={[
            styles.storyRing,
            { 
              width: ringStyle.width, 
              height: ringStyle.height,
              borderRadius: ringStyle.borderRadius 
            }
          ]}
          start={{ x: 0.90, y: 0.25 }}
          end={{ x: 0.10, y: 0.75 }}
          locations={storyStatus === 'unseen' || storyStatus === 'partial' ? [0, 1] : undefined}
        >
          {/* Instagram-style transparent padding ring */}
          <View style={[
            styles.paddingRing,
            { 
              width: ringStyle.width - 6, 
              height: ringStyle.height - 6,
              borderRadius: ringStyle.borderRadius - 3 
            }
          ]}>
            <View style={[
              styles.imageContainer,
              { 
                width: ringStyle.width - 12, 
                height: ringStyle.height - 12,
                borderRadius: imageStyle.borderRadius 
              }
            ]}>
              <FastImage
                source={{ 
                  uri: user.avatar,
                  priority: FastImage.priority.high,
                  cache: FastImage.cacheControl.immutable
                }}
                style={[
                  styles.avatar,
                  { 
                    width: ringStyle.width - 12, 
                    height: ringStyle.height - 12,
                    borderRadius: imageStyle.borderRadius 
                  }
                ]}
                resizeMode={FastImage.resizeMode.cover}
              />
            </View>
          </View>
        </LinearGradient>
      ) : (
        <View style={[
          styles.imageContainer,
          { 
            width: size, 
            height: size,
            borderRadius: imageStyle.borderRadius 
          }
        ]}>
          <FastImage
            source={{ 
              uri: user.avatar,
              priority: FastImage.priority.normal,
              cache: FastImage.cacheControl.immutable
            }}
            style={[
              styles.avatar,
              { 
                width: size, 
                height: size,
                borderRadius: imageStyle.borderRadius 
              }
            ]}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} style={styles.touchable}>
        {renderContent()}
        {showUsername && (
          <Text style={styles.username} numberOfLines={1}>
            {user.username}
          </Text>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.wrapper}>
      {renderContent()}
      {showUsername && (
        <Text style={styles.username} numberOfLines={1}>
          {user.username}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  touchable: {
    alignItems: 'center',
  },
  storyRing: {
    padding: 3, // Instagram-standard 3px ring width (matching StoryBar)
    alignItems: 'center',
    justifyContent: 'center',
  },
  paddingRing: {
    backgroundColor: 'transparent', // Transparent for PostCard context
    alignItems: 'center',
    justifyContent: 'center',
    // No padding here - the spacing comes from the size calculations
  },
  imageContainer: {
    backgroundColor: '#000',
    overflow: 'hidden',
  },
  avatar: {
    // Styles applied inline based on props
  },
  username: {
    color: 'white',
    fontWeight: '500',
    marginTop: 4,
    textAlign: 'center',
    maxWidth: 80,
  },
  wrapper: {
    alignItems: 'center',
  },
});

export default StoryRing;
