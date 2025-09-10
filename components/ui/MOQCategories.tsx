import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from 'react-native-reanimated';
import { 
  TrendingUp, 
  Clock, 
  Flame, 
  CheckCircle, 
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';
import MOQProgressBar from './MOQProgressBar';

const { width } = Dimensions.get('window');

interface MOQItem {
  id: string;
  title: string;
  designer: string;
  imageUrl: string;
  currentProgress: number;
  targetMOQ: number;
  currentUpvotes: number;
  category: string;
  timeLeft?: number; // in hours
  isExpired?: boolean;
}

interface MOQCategoriesProps {
  onItemPress: (item: MOQItem) => void;
  onRefresh?: () => void;
}

// Mock MOQ items for different categories
const MOCK_MOQ_ITEMS: MOQItem[] = [
  // Almost Finished (70%+ MOQ)
  {
    id: '1',
    title: 'Futuristic Streetwear Jacket',
    designer: 'CyberStyle',
    imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=600&fit=crop',
    currentProgress: 85,
    targetMOQ: 100,
    currentUpvotes: 85,
    category: 'almost-finished',
  },
  {
    id: '2',
    title: 'Minimalist Summer Dress',
    designer: 'CleanLines',
    imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop',
    currentProgress: 78,
    targetMOQ: 80,
    currentUpvotes: 78,
    category: 'almost-finished',
  },
  
  // Buy Now (100% MOQ reached)
  {
    id: '3',
    title: 'Vintage Denim Collection',
    designer: 'RetroChic',
    imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&h=600&fit=crop',
    currentProgress: 100,
    targetMOQ: 75,
    currentUpvotes: 100,
    category: 'buy-now',
  },
  {
    id: '4',
    title: 'Athleisure Performance Set',
    designer: 'SportLuxe',
    imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=400&h=600&fit=crop',
    currentProgress: 120,
    targetMOQ: 90,
    currentUpvotes: 120,
    category: 'buy-now',
  },
  
  // Last Season (7 days expired without MOQ)
  {
    id: '5',
    title: 'Bohemian Maxi Dress',
    designer: 'BohoVibe',
    imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
    currentProgress: 45,
    targetMOQ: 100,
    currentUpvotes: 45,
    category: 'last-season',
    isExpired: true,
  },
  
  // Last Call (final 24 hours after MOQ)
  {
    id: '6',
    title: 'Luxury Evening Gown',
    designer: 'ElegantGowns',
    imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=400&h=600&fit=crop',
    currentProgress: 100,
    targetMOQ: 80,
    currentUpvotes: 100,
    category: 'last-call',
    timeLeft: 18,
  },
];

const CATEGORIES = [
  { id: 'almost-finished', title: 'Almost Finished', icon: TrendingUp, color: '#059669' },
  { id: 'buy-now', title: 'Buy Now', icon: CheckCircle, color: '#16a34a' },
  { id: 'last-season', title: 'Last Season', icon: Clock, color: '#dc2626' },
  { id: 'last-call', title: 'Last Call', icon: Flame, color: '#ea580c' },
];

export default function MOQCategories({ onItemPress, onRefresh }: MOQCategoriesProps) {
  const [activeCategory, setActiveCategory] = useState('almost-finished');
  const [refreshing, setRefreshing] = useState(false);
  const [showTouring, setShowTouring] = useState(false);
  const [hasSeenTouring, setHasSeenTouring] = useState(false);
  
  const scrollX = useSharedValue(0);
  const categoryScrollRef = useRef<ScrollView>(null);

  // Show touring tooltip on first visit
  React.useEffect(() => {
    if (!hasSeenTouring) {
      setShowTouring(true);
      setTimeout(() => {
        setShowTouring(false);
        setHasSeenTouring(true);
      }, 4000);
    }
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    if (onRefresh) {
      await onRefresh();
    }
    // Simulate refresh delay
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleCategoryPress = (categoryId: string) => {
    setActiveCategory(categoryId);
    
    // Animate scroll to category
    const categoryIndex = CATEGORIES.findIndex(cat => cat.id === categoryId);
    if (categoryIndex !== -1) {
      categoryScrollRef.current?.scrollTo({
        x: categoryIndex * 120,
        animated: true,
      });
    }
  };

  const handleItemUpvote = (itemId: string) => {
    // In a real app, this would update the upvote count
    console.log(`Upvoted item: ${itemId}`);
  };

  const getItemsByCategory = (categoryId: string) => {
    return MOCK_MOQ_ITEMS.filter(item => item.category === categoryId);
  };

  const getCategoryColor = (categoryId: string) => {
    return CATEGORIES.find(cat => cat.id === categoryId)?.color || activeTheme.colors.primary;
  };

  const renderCategoryTab = (category: typeof CATEGORIES[0]) => {
    const isActive = activeCategory === category.id;
    const itemCount = getItemsByCategory(category.id).length;
    
    return (
      <TouchableOpacity
        key={category.id}
        style={[
          styles.categoryTab,
          isActive && { backgroundColor: category.color + '20' }
        ]}
        onPress={() => handleCategoryPress(category.id)}
      >
        <category.icon 
          size={20} 
          color={isActive ? category.color : activeTheme.colors.subtext} 
        />
        <Text style={[
          styles.categoryTabText,
          isActive && { color: category.color, fontWeight: '600' }
        ]}>
          {category.title}
        </Text>
        <View style={[
          styles.categoryBadge,
          { backgroundColor: isActive ? category.color : activeTheme.colors.subtext }
        ]}>
          <Text style={styles.categoryBadgeText}>{itemCount}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderMOQItem = (item: MOQItem) => {
    const categoryColor = getCategoryColor(item.category);
    
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.moqItem}
        onPress={() => onItemPress(item)}
        activeOpacity={0.8}
      >
        <View style={styles.moqItemImageContainer}>
          <LinearGradient
            colors={['rgba(0,0,0,0.1)', 'transparent']}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.moqItemImageText}>{item.designer}</Text>
        </View>
        
        <View style={styles.moqItemContent}>
          <Text style={styles.moqItemTitle} numberOfLines={2}>
            {item.title}
          </Text>
          
          <MOQProgressBar
            currentProgress={item.currentProgress}
            targetMOQ={item.targetMOQ}
            currentUpvotes={item.currentUpvotes}
            onUpvote={() => handleItemUpvote(item.id)}
            style={styles.moqProgressBar}
          />
          
          <View style={styles.moqItemFooter}>
            <View style={[styles.categoryIndicator, { backgroundColor: categoryColor }]}>
              <Text style={styles.categoryIndicatorText}>
                {CATEGORIES.find(cat => cat.id === item.category)?.title}
              </Text>
            </View>
            
            {item.timeLeft !== undefined && (
              <View style={styles.timeLeftContainer}>
                <Clock size={14} color="#ef4444" />
                <Text style={styles.timeLeftText}>{item.timeLeft}h left</Text>
              </View>
            )}
            
            {item.isExpired && (
              <View style={styles.expiredContainer}>
                <AlertTriangle size={14} color="#dc2626" />
                <Text style={styles.expiredText}>Expired</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderCategoryContent = () => {
    const items = getItemsByCategory(activeCategory);
    
    if (items.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>
            No items in this category yet
          </Text>
        </View>
      );
    }

    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.itemsContainer}
        decelerationRate="fast"
        snapToInterval={width - 60}
        snapToAlignment="center"
      >
        {items.map(renderMOQItem)}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Category Tabs */}
      <ScrollView
        ref={categoryScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
        decelerationRate="fast"
        snapToInterval={120}
        snapToAlignment="center"
      >
        {CATEGORIES.map(renderCategoryTab)}
      </ScrollView>

      {/* Category Content */}
      <View style={styles.contentContainer}>
        {renderCategoryContent()}
      </View>

      {/* Touring Tooltip */}
      {showTouring && (
        <View style={styles.touringContainer}>
          <View style={styles.touringTip}>
            <Text style={styles.touringText}>
              💡 Upvote designs to push them into production
            </Text>
          </View>
        </View>
      )}

      {/* Pull to Refresh */}
      <RefreshControl
        refreshing={refreshing}
        onRefresh={handleRefresh}
        colors={[activeTheme.colors.primary]}
        tintColor={activeTheme.colors.primary}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  categoriesContainer: {
    paddingHorizontal: 15,
    gap: 12,
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    gap: 8,
    minWidth: 120,
    justifyContent: 'center',
  },
  categoryTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: activeTheme.colors.subtext,
  },
  categoryBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  categoryBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  contentContainer: {
    flex: 1,
    marginTop: 20,
  },
  itemsContainer: {
    paddingHorizontal: 15,
    gap: 16,
  },
  moqItem: {
    width: width - 60,
    backgroundColor: activeTheme.colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
  },
  moqItemImageContainer: {
    height: 120,
    backgroundColor: 'rgba(107, 114, 128, 0.1)',
    justifyContent: 'flex-end',
    padding: 12,
    position: 'relative',
  },
  moqItemImageText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  moqItemContent: {
    padding: 16,
  },
  moqItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 12,
    lineHeight: 20,
  },
  moqProgressBar: {
    marginBottom: 12,
  },
  moqItemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  categoryIndicator: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryIndicatorText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  timeLeftContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeLeftText: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '500',
  },
  expiredContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  expiredText: {
    fontSize: 12,
    color: '#dc2626',
    fontWeight: '500',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: activeTheme.colors.subtext,
    textAlign: 'center',
  },
  touringContainer: {
    position: 'absolute',
    top: 80,
    left: 20,
    right: 20,
    zIndex: 1000,
  },
  touringTip: {
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    alignSelf: 'center',
  },
  touringText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
});
