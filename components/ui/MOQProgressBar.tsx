import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, TrendingUp, Info } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';

const { width } = Dimensions.get('window');

interface MOQProgressBarProps {
  currentProgress: number; // 0-100
  targetMOQ: number;
  currentUpvotes: number;
  onUpvote: () => void;
  onLongPress?: () => void;
  style?: any;
}

export const MOQProgressBar: React.FC<MOQProgressBarProps> = ({
  currentProgress,
  targetMOQ,
  currentUpvotes,
  onUpvote,
  onLongPress,
  style,
}) => {
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [hasSeenTooltip, setHasSeenTooltip] = useState(false);
  
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const heartScaleAnim = useRef(new Animated.Value(1)).current;
  const tooltipOpacity = useRef(new Animated.Value(0)).current;

  // Calculate progress percentage
  const progressPercentage = Math.min(currentProgress, 100);
  
  // Determine colors based on progress
  const getProgressColors = () => {
    if (progressPercentage < 70) {
      return ['#9333ea', '#c084fc']; // Purple gradient
    } else if (progressPercentage < 100) {
      return ['#059669', '#10b981']; // Green gradient
    } else {
      return ['#16a34a', '#22c55e']; // Bright green
    }
  };

  // Get status text and category
  const getStatusInfo = () => {
    if (progressPercentage >= 100) {
      return { text: 'Buy Now', category: 'buy-now', color: '#16a34a' };
    } else if (progressPercentage >= 70) {
      return { text: 'Almost Finished', category: 'almost-finished', color: '#059669' };
    } else if (progressPercentage >= 50) {
      return { text: 'Getting Close', category: 'getting-close', color: '#9333ea' };
    } else {
      return { text: 'Early Stage', category: 'early-stage', color: '#7c3aed' };
    }
  };

  const statusInfo = getStatusInfo();

  const handleUpvote = () => {
    if (!isUpvoted) {
      setIsUpvoted(true);
      
      // Animate heart scale
      Animated.sequence([
        Animated.timing(heartScaleAnim, {
          toValue: 1.3,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(heartScaleAnim, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();

      // Animate progress bar scale
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.05,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 100,
          useNativeDriver: true,
        }),
      ]).start();

      onUpvote();
    }
  };

  const handleLongPress = () => {
    if (onLongPress) {
      onLongPress();
    } else {
      // Show default MOQ breakdown
      showMOQBreakdown();
    }
  };

  const showMOQBreakdown = () => {
    Alert.alert(
      'MOQ Breakdown',
      `Current Progress: ${progressPercentage.toFixed(1)}%\n` +
      `Target MOQ: ${targetMOQ} upvotes\n` +
      `Current Upvotes: ${currentUpvotes}\n\n` +
      `Status: ${statusInfo.text}\n` +
      `Category: ${statusInfo.category}`,
      [{ text: 'OK' }]
    );
  };

  const showTouringTooltip = () => {
    if (!hasSeenTooltip) {
      setShowTooltip(true);
      setHasSeenTooltip(true);
      
      Animated.timing(tooltipOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();

      setTimeout(() => {
        Animated.timing(tooltipOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: false,
        }).start(() => setShowTooltip(false));
      }, 3000);
    }
  };

  return (
    <View style={[styles.container, style]}>
      {/* Progress Bar */}
      <TouchableOpacity
        style={styles.progressContainer}
        onPress={showTouringTooltip}
        onLongPress={handleLongPress}
        activeOpacity={0.8}
      >
        <Animated.View style={[styles.progressWrapper, { transform: [{ scale: scaleAnim }] }]}>
          {/* Background Track */}
          <View style={styles.progressTrack} />
          
          {/* Progress Fill */}
          <LinearGradient
            colors={getProgressColors()}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.progressFill,
              { width: `${progressPercentage}%` }
            ]}
          />
          
          {/* Progress Text Overlay */}
          <View style={styles.progressTextContainer}>
            <Text style={styles.progressText}>
              {progressPercentage.toFixed(0)}%
            </Text>
          </View>
        </Animated.View>
      </TouchableOpacity>

      {/* Status and Upvote Section */}
      <View style={styles.statusSection}>
        <View style={styles.statusInfo}>
          <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
          <Text style={[styles.statusText, { color: statusInfo.color }]}>
            {statusInfo.text}
          </Text>
        </View>
        
        <TouchableOpacity
          style={styles.upvoteButton}
          onPress={handleUpvote}
          activeOpacity={0.7}
        >
          <Animated.View style={{ transform: [{ scale: heartScaleAnim }] }}>
            <Heart
              size={20}
              color={isUpvoted ? '#ef4444' : '#6b7280'}
              fill={isUpvoted ? '#ef4444' : 'none'}
            />
          </Animated.View>
          <Text style={[styles.upvoteText, isUpvoted && styles.upvoteTextActive]}>
            {currentUpvotes}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Touring Tooltip */}
      {showTooltip && (
        <Animated.View style={[styles.tooltip, { opacity: tooltipOpacity }]}>
          <View style={styles.tooltipContent}>
            <Info size={16} color="white" />
            <Text style={styles.tooltipText}>
              Green means closer to production goal! Tap to see details.
            </Text>
          </View>
        </Animated.View>
      )}

      {/* MOQ Info Button */}
      <TouchableOpacity
        style={styles.infoButton}
        onPress={showMOQBreakdown}
      >
        <TrendingUp size={16} color="#6b7280" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  progressContainer: {
    position: 'relative',
  },
  progressWrapper: {
    position: 'relative',
  },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(107, 114, 128, 0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: '100%',
    borderRadius: 4,
  },
  progressTextContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressText: {
    fontSize: 10,
    fontWeight: '700',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statusSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  upvoteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  upvoteText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  upvoteTextActive: {
    color: '#ef4444',
  },
  tooltip: {
    position: 'absolute',
    top: -50,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  tooltipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
    alignSelf: 'center',
  },
  tooltipText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  infoButton: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default MOQProgressBar;

