import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  TextInput,
  Animated,
} from 'react-native';
import { Search, Filter, X } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Rect, Defs, LinearGradient as SvgLinearGradient, Stop } from 'react-native-svg';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';
import { allCategories, CategoryItem } from '../../constants/categoryData';

const { width } = Dimensions.get('window');

// Use the same dimensions as designer story bar
const VISIBLE_CATEGORIES = 3.25; // Show exactly 3.25 categories like story bar
const CATEGORY_GAP = 20; // Same gap as story bar
const MAX_CATEGORY_SIZE = 100; // Same max size as story bar

// Calculate optimal category size (same logic as story bar)
const TOTAL_GAP_SPACE = CATEGORY_GAP * (Math.floor(VISIBLE_CATEGORIES) - 1);
const AVAILABLE_SPACE_FOR_CATEGORIES = width - TOTAL_GAP_SPACE;
const CALCULATED_CATEGORY_SIZE = Math.floor(AVAILABLE_SPACE_FOR_CATEGORIES / VISIBLE_CATEGORIES);
const CATEGORY_SIZE = Math.min(CALCULATED_CATEGORY_SIZE, MAX_CATEGORY_SIZE);

interface CategoryCarouselProps {
  onCategorySelect?: (category: CategoryItem) => void;
  onSearch?: (query: string) => void;
  onFilterPress?: () => void;
  selectedCategoryId?: string;
}

const CategoryCarousel: React.FC<CategoryCarouselProps> = ({
  onCategorySelect,
  onSearch,
  onFilterPress,
  selectedCategoryId = 'for_you',
}) => {
  const handleCategoryPress = (category: CategoryItem) => {
    onCategorySelect?.(category);
  };

  const renderCategory = (category: CategoryItem, index: number) => {
    const isSelected = selectedCategoryId === category.id;
    
    // Story ring configuration (similar to UserAvatar)
    const D = CATEGORY_SIZE; // Image diameter
    const R = 2.5; // Ring thickness  
    const G = 3; // Gap width
    const O = D + 2 * (R + G); // Outer container diameter
    
    const svgCenter = O / 2;
    const strokeRadius = svgCenter - (R / 2);
    const gradientId = `categoryGradient_${category.id}`;
    
    // Ring colors - purple gradient for selected, gray for unselected
    const ringColors = isSelected 
      ? ['#8B5CF6', '#A855F7', '#C084FC'] // Purple gradient
      : ['#E5E7EB', '#D1D5DB', '#9CA3AF']; // Gray gradient
    
    return (
      <View
        key={category.id}
        style={styles.categoryContainer}
      >
        <TouchableOpacity
          style={[
            styles.categoryItem,
            { width: O, height: O } // Use outer container size
          ]}
          onPress={() => handleCategoryPress(category)}
          activeOpacity={0.8}
        >
          {/* SVG Ring */}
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
                    stopColor={color}
                  />
                ))}
              </SvgLinearGradient>
            </Defs>
            <Rect
              x={R / 2}
              y={R / 2}
              width={O - R}
              height={O - R}
              rx={12} // Rounded corners to match the 8px image + 4px padding
              ry={12}
              stroke={`url(#${gradientId})`}
              strokeWidth={R}
              fill="transparent"
            />
          </Svg>
          
          {/* Category Image */}
          <Image
            source={{ uri: category.image }}
            style={[
              styles.categoryImage,
              { 
                width: D, 
                height: D,
                borderRadius: 8 // Square with 8px rounded corners like designers
              }
            ]}
          />
        </TouchableOpacity>
        
        {/* Text below the container */}
        <Text style={[
          styles.categoryLabel,
          isSelected && styles.selectedCategoryLabel
        ]} numberOfLines={1}>
          {category.label}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
        bounces={true}
        decelerationRate="normal"
      >
        {allCategories.map((category, index) => renderCategory(category, index))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    paddingVertical: responsiveSize(12),
  },
  scrollView: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingHorizontal: responsiveSize(16),
    alignItems: 'flex-start', // Align to top to accommodate text below
  },
  categoryContainer: {
    alignItems: 'center',
    marginRight: CATEGORY_GAP,
    width: CATEGORY_SIZE + 2 * (2.5 + 3), // Account for ring + gap
  },
  categoryItem: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: responsiveSize(8), // Space between image and text
  },
  selectedCategory: {
    // Removed - now handled by SVG ring
  },
  categoryImage: {
    resizeMode: 'cover',
  },
  categoryLabel: {
    color: '#111827',
    fontSize: responsiveSize(12),
    fontWeight: '500',
    textAlign: 'center',
    maxWidth: CATEGORY_SIZE,
  },
  selectedCategoryLabel: {
    color: activeTheme.colors.primary,
    fontWeight: '600',
  },
});

export default CategoryCarousel;
