import React, { useState, useRef, useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Animated, Platform, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { MotiView, AnimatePresence } from 'moti';
import { Easing } from 'react-native-reanimated';

const { height: screenHeight } = Dimensions.get('window');

interface EngagementBarProps {
  post: {
    id: string;
    upvotes: number;
    downvotes: number;
    comments: number;
    shares: number;
    isLiked?: boolean;
    isDisliked?: boolean;
    isCommented?: boolean;
    isShared?: boolean;
    isSaved?: boolean;
  };
  user: {
    id: string;
    isFollowing?: boolean;
  };
  onUpvote: (postId: string) => void;
  onDownvote: (postId: string) => void;
  onComment: (postId: string) => void;
  onShare: (postId: string) => void;
  onSave: (postId: string) => void;
  onFollow: (userId: string) => void;
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

const EngagementBar: React.FC<EngagementBarProps> = ({
  post,
  user,
  onUpvote,
  onDownvote,
  onComment,
  onShare,
  onSave,
  onFollow,
}) => {
  const [superUpvoteCount, setSuperUpvoteCount] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [showParticles, setShowParticles] = useState(false);
  const [showFireParticles, setShowFireParticles] = useState(false);
  
  // Animation refs
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  // Reset super upvote counter after delay
  useEffect(() => {
    if (superUpvoteCount > 0) {
      const timer = setTimeout(() => {
        setSuperUpvoteCount(0);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [superUpvoteCount]);

  const handleUpvote = () => {
    const newCount = superUpvoteCount + 1;
    setSuperUpvoteCount(newCount);
    
    // Show popcorn particles for regular upvote
    setShowParticles(true);
    setTimeout(() => setShowParticles(false), 1000);
    
    // Scale animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.3,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    // Super upvote after 4 rapid clicks
    if (newCount >= 4) {
      setIsAnimating(true);
      setShowFireParticles(true);
      
      // Shake animation for super upvote
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
      ]).start(() => {
        setTimeout(() => {
          setIsAnimating(false);
          setShowFireParticles(false);
          setSuperUpvoteCount(0);
        }, 1500);
      });
    }

    onUpvote(post.id);
  };

  const handleDownvote = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.1,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
    onDownvote(post.id);
  };

  const isSuperUpvote = superUpvoteCount >= 4 || isAnimating;

  return (
    <View style={styles.container}>
      {/* 1. UPVOTE BUTTON */}
      <TouchableOpacity style={styles.button} onPress={handleUpvote}>
        <View style={styles.buttonContainer}>
          <Animated.View style={[
            styles.iconContainer,
            { 
              transform: [
                { scale: scaleAnim },
                { translateX: shakeAnim }
              ] 
            }
          ]}>
            <MotiView
              animate={{
                scale: post.isLiked || isAnimating ? 1.2 : 1,
                rotate: isAnimating ? '360deg' : '0deg',
              }}
              transition={{
                type: 'timing',
                duration: isAnimating ? 500 : 200,
                easing: Easing.out(Easing.quad),
              }}
            >
              <Image
                source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/upvote-LgsHILlTYLkORsHkdCLqBcds5uaXrw.svg' }}
                style={[
                  styles.icon,
                  (post.isLiked || isAnimating) && styles.activeUpvote
                ]}
                contentFit="contain"
              />
            </MotiView>
          </Animated.View>
          
          {/* Popcorn particles for regular upvote */}
          <AnimatePresence>
            {showParticles && (
              <MotiView
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={styles.particleContainer}
              >
                {[...Array(6)].map((_, i) => (
                  <MotiView
                    key={`popcorn-${i}`}
                    from={{ 
                      translateY: 0, 
                      translateX: 0, 
                      opacity: 1,
                      scale: 0.5,
                    }}
                    animate={{ 
                      translateY: -30 - Math.random() * 20,
                      translateX: (Math.random() - 0.5) * 40,
                      opacity: 0,
                      scale: 1,
                    }}
                    transition={{
                      type: 'timing',
                      duration: 1000,
                      delay: i * 50,
                    }}
                    style={[
                      styles.popcornParticle,
                      { 
                        left: 12 + (i % 3) * 8,
                        top: 12 + Math.floor(i / 3) * 8,
                      }
                    ]}
                  />
                ))}
              </MotiView>
            )}
          </AnimatePresence>
          
          {/* Fire particles for super upvote */}
          <AnimatePresence>
            {showFireParticles && (
              <MotiView
                from={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={styles.particleContainer}
              >
                {[...Array(8)].map((_, i) => (
                  <MotiView
                    key={`fire-${i}`}
                    from={{ 
                      translateY: 0, 
                      translateX: 0, 
                      opacity: 1,
                      scale: 0.3,
                    }}
                    animate={{ 
                      translateY: -40 - Math.random() * 30,
                      translateX: (Math.random() - 0.5) * 50,
                      opacity: 0,
                      scale: 1.2,
                    }}
                    transition={{
                      type: 'timing',
                      duration: 1200,
                      delay: i * 75,
                      repeat: 2,
                    }}
                    style={[
                      styles.fireParticle,
                      { 
                        left: 16 + (i % 4) * 6,
                        top: 16 + Math.floor(i / 4) * 6,
                      }
                    ]}
                  />
                ))}
              </MotiView>
            )}
          </AnimatePresence>
        </View>
        <Text style={[styles.count, isAnimating && styles.superUpvoteText]}>
          {formatNumber(post.upvotes)}
        </Text>
      </TouchableOpacity>

      {/* 2. DOWNVOTE BUTTON */}
      <TouchableOpacity style={styles.button} onPress={handleDownvote}>
        <MotiView
          animate={{
            scale: post.isDisliked ? 1.1 : 1,
          }}
          transition={{
            type: 'timing',
            duration: 200,
          }}
        >
          <Image
            source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/down%20vote-0sUUKSCxjMR5vbdRlhBzDhvTgHeGki.svg' }}
            style={[
              styles.icon,
              post.isDisliked && styles.activeDownvote
            ]}
            contentFit="contain"
          />
        </MotiView>
        <Text style={styles.count}>{formatNumber(Math.floor(post.downvotes))}</Text>
      </TouchableOpacity>

      {/* 3. COMMENT BUTTON */}
      <TouchableOpacity style={styles.button} onPress={() => onComment(post.id)}>
        <MotiView
          animate={{
            scale: post.isCommented ? 1.1 : 1,
          }}
          transition={{
            type: 'timing',
            duration: 200,
          }}
        >
          <Image
            source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Chat-Icon-9D9fP1Lt0FNdGAKEdz1WCulunt560h.svg' }}
            style={[
              styles.icon,
              post.isCommented && styles.activeComment
            ]}
            contentFit="contain"
          />
        </MotiView>
        <Text style={styles.count}>{formatNumber(post.comments)}</Text>
      </TouchableOpacity>

      {/* 4. SHARE BUTTON */}
      <TouchableOpacity style={styles.button} onPress={() => onShare(post.id)}>
        <MotiView
          animate={{
            scale: post.isShared ? 1.1 : 1,
            rotate: post.isShared ? '15deg' : '0deg',
          }}
          transition={{
            type: 'timing',
            duration: 300,
          }}
        >
          <View style={[styles.iconContainer, post.isShared && styles.activeShare]}>
            {/* Custom Share SVG */}
            <View style={styles.icon}>
              <Text style={[styles.shareIcon, post.isShared && styles.activeShareText]}>↗</Text>
            </View>
          </View>
        </MotiView>
        <Text style={styles.count}>{formatNumber(post.shares)}</Text>
      </TouchableOpacity>

      {/* 5. SAVE BUTTON */}
      <TouchableOpacity style={styles.button} onPress={() => onSave(post.id)}>
        <MotiView
          animate={{
            scale: post.isSaved ? 1.1 : 1,
          }}
          transition={{
            type: 'timing',
            duration: 200,
          }}
        >
          <Image
            source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Save%20Icon%20-%20Action%20bar-uLNIGR1cH3vCvaZauDZ6eA9RtbNh8m.svg' }}
            style={[
              styles.icon,
              post.isSaved && styles.activeSave
            ]}
            contentFit="contain"
          />
        </MotiView>
        <Text style={styles.saveText}>{post.isSaved ? 'Saved' : 'Save'}</Text>
      </TouchableOpacity>

      {/* 6. FOLLOW BUTTON */}
      <TouchableOpacity style={styles.button} onPress={() => onFollow(user.id)}>
        <MotiView
          animate={{
            scale: user.isFollowing ? 1.1 : 1,
          }}
          transition={{
            type: 'timing',
            duration: 200,
          }}
        >
          <Image
            source={{ uri: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/follow%20icon-SQtzPpyMDTdtwCCC601O2HzxWCknrp.svg' }}
            style={[
              styles.followIcon,
              user.isFollowing && styles.activeFollow
            ]}
            contentFit="contain"
          />
        </MotiView>
        {!user.isFollowing && <Text style={styles.followText}>Follow</Text>}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 16,
    top: screenHeight * 0.25, // Top 1/4 of screen
    flexDirection: 'column',
    alignItems: 'center',
    gap: 24,
    zIndex: 100,
  },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  icon: {
    width: 24,
    height: 24,
  },
  followIcon: {
    width: 27,
    height: 26,
  },
  shareIcon: {
    fontSize: 24,
    color: 'white',
    fontWeight: 'bold',
  },
  count: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  saveText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  followText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  // Active states with color filters (approximated with tintColor)
  activeUpvote: {
    tintColor: '#FE2C55', // Pink
  },
  activeDownvote: {
    tintColor: '#5AB0F6', // Blue
  },
  activeComment: {
    tintColor: '#00AD70', // Green
  },
  activeShare: {
    backgroundColor: 'rgba(250, 204, 21, 0.2)', // Yellow glow
    borderRadius: 16,
  },
  activeShareText: {
    color: '#FACC15', // Yellow
  },
  activeSave: {
    tintColor: '#43086D', // Purple
  },
  activeFollow: {
    tintColor: '#FE2C55', // Pink
  },
  superUpvoteText: {
    color: '#FE2C55',
    fontWeight: 'bold',
    textShadowColor: 'rgba(254, 44, 85, 0.8)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 5,
  },
  // Particle containers and effects
  particleContainer: {
    position: 'absolute',
    top: -20,
    left: -20,
    right: -20,
    bottom: -20,
    pointerEvents: 'none',
    zIndex: 10,
  },
  popcornParticle: {
    position: 'absolute',
    width: 6,
    height: 6,
    backgroundColor: '#FFD700',
    borderRadius: 3,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 3,
    elevation: 5,
  },
  fireParticle: {
    position: 'absolute',
    width: 5,
    height: 10,
    backgroundColor: '#FF6B35',
    borderRadius: 2.5,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 8,
  },
});

export default EngagementBar;
