import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import { Heart } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';

interface MoqBarProps {
  progress: number; // 0-100
  timeLeft: string; // e.g., "2 days", "12 hours"
  upvotes: number;
  isUpvoted?: boolean;
  onUpvote?: () => void;
  onPress?: () => void;
  urgent?: boolean; // For items with <24h left
}

export default function MoqBar({
  progress,
  timeLeft,
  upvotes,
  isUpvoted = false,
  onUpvote,
  onPress,
  urgent = false,
}: MoqBarProps) {
  const [upvoted, setUpvoted] = useState(isUpvoted);
  const [upvoteCount, setUpvoteCount] = useState(upvotes);
  const [scaleAnim] = useState(new Animated.Value(1));

  const handleUpvote = () => {
    if (onUpvote) {
      onUpvote();
    } else {
      // Default upvote behavior
      const newUpvoted = !upvoted;
      setUpvoted(newUpvoted);
      setUpvoteCount(prev => newUpvoted ? prev + 1 : prev - 1);
      
      // Animate the heart
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.3,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  };

  const getProgressColor = () => {
    if (urgent) return '#ef4444';
    if (progress >= 90) return '#f59e0b';
    if (progress >= 75) return '#10b981';
    return activeTheme.colors.primary;
  };

  const getTimeColor = () => {
    if (urgent) return '#ef4444';
    if (progress >= 90) return '#f59e0b';
    return activeTheme.colors.subtext;
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress}%`,
                backgroundColor: getProgressColor(),
              },
            ]}
          />
        </View>
        <Text style={styles.progressText}>{progress}%</Text>
      </View>

      {/* Time and Upvotes */}
      <View style={styles.metaContainer}>
        <View style={styles.timeContainer}>
          <Text style={[styles.timeText, { color: getTimeColor() }]}>
            {timeLeft}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.upvoteButton}
          onPress={handleUpvote}
          activeOpacity={0.7}
        >
          <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
            <Heart
              size={16}
              color={upvoted ? '#ef4444' : activeTheme.colors.subtext}
              fill={upvoted ? '#ef4444' : 'none'}
            />
          </Animated.View>
          <Text style={[
            styles.upvoteText,
            { color: upvoted ? '#ef4444' : activeTheme.colors.subtext }
          ]}>
            {upvoteCount}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Urgent Indicator */}
      {urgent && (
        <View style={styles.urgentIndicator}>
          <Text style={styles.urgentText}>URGENT</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: activeTheme.colors.card,
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: activeTheme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    color: activeTheme.colors.text,
    minWidth: 30,
    textAlign: 'right',
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeContainer: {
    flex: 1,
  },
  timeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  upvoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: activeTheme.colors.border,
  },
  upvoteText: {
    fontSize: 12,
    fontWeight: '500',
  },
  urgentIndicator: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: '#ef4444',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  urgentText: {
    fontSize: 8,
    fontWeight: 'bold',
    color: 'white',
    textTransform: 'uppercase',
  },
});
