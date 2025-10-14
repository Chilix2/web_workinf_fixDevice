import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import SearchFeed from '../../components/search/SearchFeed';
import CategoryCarousel from '../../components/search/CategoryCarousel';
import FilterModal from '../../components/search/FilterModal';
import { router } from 'expo-router';
import { CategoryItem, allCategories } from '../../constants/categoryData';
import { useUIStore } from '../../store/ui';

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [selectedCategory, setSelectedCategory] = useState<CategoryItem | null>(
    allCategories.find(cat => cat.id === 'for_you') || allCategories[0]
  );
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'summer dresses', 'designer jeans', 'casual tops'
  ]);
  const [trendingSearches] = useState<string[]>([
    'sustainable fashion', 'vintage style', 'streetwear',
    'evening wear', 'luxury brands', 'affordable fashion'
  ]);

  const handleItemPress = (item: any) => {
    // Debug: Log the touch event
    console.log('🎯 Postcard touched! Item ID:', item.id);
    console.log('🎯 Item details:', { title: item.title, imageUrl: item.imageUrl });
    
    // Close any active overlays before navigation
    const { closeOverlay } = useUIStore.getState();
    closeOverlay();
    
    // Navigate to postcard detail screen
    try {
      router.push(`/postcard-detail/${item.id}`);
      console.log('✅ Navigation successful to:', `/postcard-detail/${item.id}`);
    } catch (error) {
      console.error('❌ Navigation failed:', error);
    }
  };

  const handleCategorySelect = (category: CategoryItem) => {
    setSelectedCategory(category);
    console.log('Category selected:', category);
  };

  const navigateToNextCategory = () => {
    if (!selectedCategory) return;
    
    const currentIndex = allCategories.findIndex(cat => cat.id === selectedCategory.id);
    const nextIndex = (currentIndex + 1) % allCategories.length;
    const nextCategory = allCategories[nextIndex];
    
    setSelectedCategory(nextCategory);
    console.log('Swiped to next category:', nextCategory);
  };

  const navigateToPreviousCategory = () => {
    if (!selectedCategory) return;
    
    const currentIndex = allCategories.findIndex(cat => cat.id === selectedCategory.id);
    const prevIndex = currentIndex === 0 ? allCategories.length - 1 : currentIndex - 1;
    const prevCategory = allCategories[prevIndex];
    
    setSelectedCategory(prevCategory);
    console.log('Swiped to previous category:', prevCategory);
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    
    // Add to recent searches if it's a new search
    if (query.trim() && !recentSearches.includes(query.trim())) {
      setRecentSearches(prev => [query.trim(), ...prev.slice(0, 4)]); // Keep only 5 recent searches
    }
  };

  const handleFilterPress = () => {
    setShowFilterModal(true);
  };

  const handleHistoryPress = () => {
    router.push('/(tabs)/history');
  };

  const handleApplyFilters = (newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
    console.log('Applied filters:', newFilters);
  };

  const handleClearFilters = () => {
    setFilters({});
  };

  const handleCloseFilterModal = () => {
    setShowFilterModal(false);
  };

  // Create swipe gesture - more specific to avoid conflicts with TouchableOpacity
  const swipeGesture = Gesture.Pan()
    .minDistance(30) // Minimum distance before gesture activates
    .failOffsetY([-20, 20]) // Fail if vertical movement is too much
    .activeOffsetX([-30, 30]) // Only activate on significant horizontal movement
    .onEnd((event) => {
      'worklet';
      const { velocityX, translationX } = event;
      
      console.log('🔄 Swipe gesture detected:', { velocityX, translationX });
      
      // Swipe left (next category) - need significant movement or velocity
      if (translationX < -80 || velocityX < -800) {
        console.log('⬅️ Swiping to next category');
        runOnJS(navigateToNextCategory)();
      }
      // Swipe right (previous category)
      else if (translationX > 80 || velocityX > 800) {
        console.log('➡️ Swiping to previous category');
        runOnJS(navigateToPreviousCategory)();
      }
    });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Category Carousel Header */}
      <CategoryCarousel
        onCategorySelect={handleCategorySelect}
        onSearch={handleSearch}
        onFilterPress={handleFilterPress}
        selectedCategoryId={selectedCategory?.id}
      />

      {/* Pinterest-Style Feed with Swipe Gesture - Re-enabled for Android compatibility */}
      <GestureDetector gesture={swipeGesture}>
        <SearchFeed
          searchQuery={searchQuery}
          filters={filters}
          selectedCategory={selectedCategory?.id}
          onItemPress={handleItemPress}
          onSearchChange={handleSearch}
          onFilterPress={handleFilterPress}
          onHistoryPress={handleHistoryPress}
          onClearFilters={handleClearFilters}
          recentSearches={recentSearches}
          trendingSearches={trendingSearches}
        />
      </GestureDetector>

      {/* Filter Modal */}
      <FilterModal
        visible={showFilterModal}
        onClose={handleCloseFilterModal}
        onApplyFilters={handleApplyFilters}
        currentFilters={filters}
      />

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});