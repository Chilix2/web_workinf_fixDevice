import React, { useState, useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  Animated,
  View,
  Text,
} from 'react-native';
import { Heart, Flame } from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { supabase } from '../../lib/supabase';
import { uiLogger } from '../../utils/logger';

interface SuperVoteButtonProps {
  itemType: 'post' | 'product' | 'story';
  itemId: string;
  isLiked?: boolean;
  likesCount?: number;
  superVotesCount?: number;
  onLike?: () => void;
  onSuperVote?: () => void;
  size?: 'small' | 'medium' | 'large';
}

export default function SuperVoteButton({
  itemType,
  itemId,
  isLiked = false,
  likesCount = 0,
  superVotesCount = 0,
  onLike,
  onSuperVote,
  size = 'medium',
}: SuperVoteButtonProps) {
  const [liked, setLiked] = useState(isLiked);
  const [taps, setTaps] = useState(0);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [showSuperVote, setShowSuperVote] = useState(false);
  
  // Animations
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fireOpacityAnim = useRef(new Animated.Value(0)).current;
  const fireScaleAnim = useRef(new Animated.Value(0.5)).current;
  const heartColorAnim = useRef(new Animated.Value(isLiked ? 1 : 0)).current;
  
  // Tap sequence tracking
  const tapTimestamps = useRef<number[]>([]);
  const tapTimeout = useRef<NodeJS.Timeout>();

  const sizes = {
    small: { icon: 20, container: 32 },
    medium: { icon: 24, container: 40 },
    large: { icon: 28, container: 48 },
  };

  const currentSize = sizes[size];

  useEffect(() => {
    setLiked(isLiked);
    Animated.timing(heartColorAnim, {
      toValue: isLiked ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [isLiked]);

  const resetTapSequence = () => {
    setTaps(0);
    tapTimestamps.current = [];
    if (tapTimeout.current) {
      clearTimeout(tapTimeout.current);
    }
  };

  const triggerFireAnimation = () => {
    setShowSuperVote(true);
    
    // Fire animation sequence
    Animated.parallel([
      Animated.sequence([
        Animated.timing(fireOpacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fireOpacityAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.spring(fireScaleAnim, {
          toValue: 1.5,
          tension: 100,
          friction: 3,
          useNativeDriver: true,
        }),
        Animated.timing(fireScaleAnim, {
          toValue: 0.5,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => {
      setShowSuperVote(false);
      fireScaleAnim.setValue(0.5);
    });
  };

  const recordInteraction = async (eventType: 'like' | 'super_vote') => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;

      // Record interaction event for analytics
      await supabase.from('interaction_events').insert({
        user_id: session.user.id,
        item_type: itemType,
        item_id: itemId,
        event_type: eventType,
        session_id: session.access_token.slice(0, 8), // Simple session ID
        platform: 'mobile', // You could detect this
      });

      // If super vote, also record in super_votes table
      if (eventType === 'super_vote') {
        const tapIntervals = tapTimestamps.current.slice(1).map((time, index) => 
          time - tapTimestamps.current[index]
        );

        await supabase.from('super_votes').insert({
          user_id: session.user.id,
          [`${itemType}_id`]: itemId,
          tap_count: taps,
          intensity: Math.min(3.0, taps / 3), // Scale intensity
          time_to_vote_ms: Date.now() - tapTimestamps.current[0],
          session_id: session.access_token.slice(0, 8),
          platform: 'mobile',
        });

        // Record tap sequence for analysis
        await supabase.from('vote_sequences').insert({
          user_id: session.user.id,
          item_type: itemType,
          item_id: itemId,
          tap_timestamps: tapTimestamps.current.map(ts => new Date(ts).toISOString()),
          tap_intervals: tapIntervals,
          final_action: 'super_vote',
        });

        uiLogger.info('Super vote recorded', { 
          itemType, 
          itemId, 
          tapCount: taps,
          intensity: Math.min(3.0, taps / 3) 
        });
      }
    } catch (error) {
      console.error('Error recording interaction:', error);
    }
  };

  const handlePress = async () => {
    const now = Date.now();
    const timeSinceLastTap = now - lastTapTime;
    
    // Add tap to sequence
    tapTimestamps.current.push(now);
    
    // Button press animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.85,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    // If too much time passed, reset sequence
    if (timeSinceLastTap > 800) {
      resetTapSequence();
    }

    setTaps(prev => prev + 1);
    setLastTapTime(now);

    // Clear existing timeout
    if (tapTimeout.current) {
      clearTimeout(tapTimeout.current);
    }

    // Check for super vote (3+ rapid taps)
    if (taps + 1 >= 3) {
      // Super vote triggered!
      triggerFireAnimation();
      await recordInteraction('super_vote');
      onSuperVote?.();
      resetTapSequence();
      
      // Also trigger like if not already liked
      if (!liked) {
        setLiked(true);
        Animated.timing(heartColorAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: false,
        }).start();
        onLike?.();
      }
    } else {
      // Set timeout to complete like action if no more taps
      tapTimeout.current = setTimeout(async () => {
        if (!liked) {
          setLiked(true);
          Animated.timing(heartColorAnim, {
            toValue: 1,
            duration: 200,
            useNativeDriver: false,
          }).start();
          await recordInteraction('like');
          onLike?.();
        }
        resetTapSequence();
      }, 800);
    }
  };

  const heartColor = heartColorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#9CA3AF', '#EF4444'],
  });

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.buttonContainer,
          {
            width: currentSize.container,
            height: currentSize.container,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <TouchableOpacity
          style={styles.button}
          onPress={handlePress}
          activeOpacity={0.7}
        >
          <Animated.View style={{ color: heartColor }}>
            <Heart
              size={currentSize.icon}
              color={heartColor}
              fill={liked ? heartColor : 'transparent'}
            />
          </Animated.View>
        </TouchableOpacity>

        {/* Fire animation overlay */}
        {showSuperVote && (
          <Animated.View
            style={[
              styles.fireOverlay,
              {
                opacity: fireOpacityAnim,
                transform: [{ scale: fireScaleAnim }],
              },
            ]}
          >
            <Flame size={currentSize.icon + 8} color="#FF6B35" fill="#FF6B35" />
          </Animated.View>
        )}
      </Animated.View>

      {/* Stats display */}
      {(likesCount > 0 || superVotesCount > 0) && (
        <View style={styles.statsContainer}>
          <Text style={styles.statsText}>
            {likesCount + superVotesCount * 3}
          </Text>
          {superVotesCount > 0 && (
            <View style={styles.superVoteBadge}>
              <Flame size={12} color="#FF6B35" fill="#FF6B35" />
              <Text style={styles.superVoteText}>{superVotesCount}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  buttonContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  button: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fireOverlay: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: responsiveSize(4),
  },
  statsText: {
    fontSize: responsiveSize(12),
    color: '#6B7280',
    fontWeight: '500',
  },
  superVoteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: responsiveSize(4),
    backgroundColor: '#FEF3F2',
    paddingHorizontal: responsiveSize(4),
    paddingVertical: responsiveSize(2),
    borderRadius: responsiveSize(8),
  },
  superVoteText: {
    fontSize: responsiveSize(10),
    color: '#FF6B35',
    fontWeight: '600',
    marginLeft: responsiveSize(2),
  },
});

