import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { ArrowBigUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { formatSocialNumber } from '../../utils/formatters';
import { activeTheme } from '../../constants/themes';

const darkTheme = {
  background: '#0e0e0e',
  card: '#1a1a1a',
  text: '#ffffff',
  subtext: '#a0a0a0',
  border: '#333333',
  primary: '#927AFF',
  secondary: '#A694FF',
  accent: '#F59E0B',
};

// Reanimated Popcorn Button Component
export const ReanimatedPopcornButton = ({ onPress, isLiked, likes }) => {
  const scaleAnim = useSharedValue(1);
  const popcornAnim1 = useSharedValue(0);
  const popcornAnim2 = useSharedValue(0);

  useEffect(() => {
    if (isLiked) {
      scaleAnim.value = withSpring(1.2, { damping: 8, stiffness: 150 });
      popcornAnim1.value = withTiming(1, { duration: 800 });
      popcornAnim2.value = withTiming(1, { duration: 800 });
      
      setTimeout(() => {
        scaleAnim.value = withSpring(1);
        popcornAnim1.value = withTiming(0);
        popcornAnim2.value = withTiming(0);
      }, 800);
    } else {
      scaleAnim.value = withSpring(1);
    }
  }, [isLiked]);

  const iconAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
  }));

  const popcornStyle1 = useAnimatedStyle(() => ({
    position: 'absolute',
    top: -8,
    left: '30%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: darkTheme.primary,
    opacity: interpolate(
      popcornAnim1.value,
      [0, 0.5, 1],
      [0, 1, 0],
      Extrapolate.CLAMP
    ),
    transform: [
      {
        translateY: interpolate(
          popcornAnim1.value,
          [0, 0.5, 1],
          [0, -20, -10],
          Extrapolate.CLAMP
        ),
      },
      {
        scale: interpolate(
          popcornAnim1.value,
          [0, 0.5, 1],
          [1, 1.5, 1],
          Extrapolate.CLAMP
        ),
      },
    ],
  }));

  const popcornStyle2 = useAnimatedStyle(() => ({
    position: 'absolute',
    top: -5,
    right: '30%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: darkTheme.primary,
    opacity: interpolate(
      popcornAnim2.value,
      [0, 0.5, 1],
      [0, 1, 0],
      Extrapolate.CLAMP
    ),
    transform: [
      {
        translateY: interpolate(
          popcornAnim2.value,
          [0, 0.5, 1],
          [0, -25, -15],
          Extrapolate.CLAMP
        ),
      },
      {
        scale: interpolate(
          popcornAnim2.value,
          [0, 0.5, 1],
          [1, 1.2, 1],
          Extrapolate.CLAMP
        ),
      },
    ],
  }));

  return (
    <TouchableOpacity onPress={onPress} style={styles.actionButton}>
      <View style={{ position: 'relative' }}>
        <Animated.View style={iconAnimatedStyle}>
          <ArrowBigUp size={28} color={isLiked ? darkTheme.primary : 'white'} />
        </Animated.View>
        <Animated.View style={popcornStyle1} />
        <Animated.View style={popcornStyle2} />
      </View>
      <Text style={styles.actionText}>{formatSocialNumber(likes)}</Text>
    </TouchableOpacity>
  );
};

// Product Card Component
export const ProductCard = ({ product, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress} style={styles.productCard}>
      <View style={styles.productImageContainer}>
        <Image source={{ uri: product.imageUrl }} style={styles.productImage} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.productGradient}
        />
        <View style={styles.productInfo}>
          <Text style={styles.productName}>{product.name}</Text>
          <Text style={styles.productPrice}>€{product.price}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// Category Tab Component
export const CategoryTab = ({ category, isActive, onPress }) => {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      style={[styles.categoryTab, isActive && styles.activeCategoryTab]}
    >
      <Text style={[styles.categoryTabText, isActive && styles.activeCategoryTabText]}>
        {category}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '500',
  },
  productCard: {
    width: 160,
    height: 208,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: darkTheme.card,
  },
  productImageContainer: {
    flex: 1,
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  productGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  productInfo: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  productName: {
    fontSize: 16,
    fontWeight: '700',
    color: 'white',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  categoryTab: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: darkTheme.card,
    borderWidth: 1,
    borderColor: darkTheme.border,
  },
  activeCategoryTab: {
    backgroundColor: darkTheme.primary,
    borderColor: darkTheme.primary,
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: darkTheme.subtext,
  },
  activeCategoryTabText: {
    color: 'white',
  },
});