import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { 
  ArrowLeft,
  Heart, 
  ShoppingCart, 
  Clock, 
  TrendingUp, 
  Star, 
  Package, 
  Eye,
  Bookmark,
  User,
  Award,
  Target,
  ChevronRight
} from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';
import { useUserInteraction } from '../../contexts/UserInteractionContext';

const { width } = Dimensions.get('window');
const itemWidth = (width - responsiveSize(48)) / 2; // 2 columns with margins

interface HistoryCategory {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  count: number;
  color: string;
  items: HistoryItem[];
}

interface HistoryItem {
  id: string;
  imageUrl: string;
  title: string;
  designer: string;
  designerImage: string;
  type: 'upvoted' | 'viewed' | 'saved' | 'following' | 'trending' | 'moq' | 'achievement' | 'goal';
}

export default function HistoryScreen() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const { getHistoryByCategory } = useUserInteraction();

  // Get real data from context
  const upvotedItems = getHistoryByCategory('upvoted');
  const recentlyViewedItems = getHistoryByCategory('recently_viewed');
  const savedItems = getHistoryByCategory('saved');
  const sharedItems = getHistoryByCategory('shared');
  const purchasedItems = getHistoryByCategory('purchased');
  const moqItems = getHistoryByCategory('moq_status');

  // History categories with real data
  const historyCategories: HistoryCategory[] = [
    {
      id: 'upvoted',
      title: 'Upvoted Items',
      description: 'Items you\'ve liked and saved',
      icon: <Heart size={24} color="#FF6B6B" fill="#FF6B6B" />,
      count: upvotedItems.length,
      color: '#FF6B6B',
      items: upvotedItems.map(item => ({
        id: item.id,
        imageUrl: item.imageUrl,
        title: item.title,
        designer: item.designer,
        designerImage: item.designerImage,
        type: 'upvoted' as const,
      })),
    },
    {
      id: 'viewed_recently',
      title: 'Recently Viewed',
      description: 'Your browsing history',
      icon: <Eye size={24} color="#45B7D1" />,
      count: recentlyViewedItems.length,
      color: '#45B7D1',
      items: recentlyViewedItems.map(item => ({
        id: item.id,
        imageUrl: item.imageUrl,
        title: item.title,
        designer: item.designer,
        designerImage: item.designerImage,
        type: 'viewed' as const,
      })),
    },
    {
      id: 'saved_collections',
      title: 'Saved Collections',
      description: 'Curated style collections',
      icon: <Bookmark size={24} color="#96CEB4" />,
      count: savedItems.length,
      color: '#96CEB4',
      items: savedItems.map(item => ({
        id: item.id,
        imageUrl: item.imageUrl,
        title: item.title,
        designer: item.designer,
        designerImage: item.designerImage,
        type: 'saved' as const,
      })),
    },
    {
      id: 'shared',
      title: 'Shared Items',
      description: 'Items you\'ve shared with others',
      icon: <User size={24} color="#FFEAA7" />,
      count: sharedItems.length,
      color: '#FFEAA7',
      items: sharedItems.map(item => ({
        id: item.id,
        imageUrl: item.imageUrl,
        title: item.title,
        designer: item.designer,
        designerImage: item.designerImage,
        type: 'following' as const,
      })),
    },
    {
      id: 'purchased',
      title: 'Purchased Items',
      description: 'Your purchase history',
      icon: <TrendingUp size={24} color="#DDA0DD" />,
      count: purchasedItems.length,
      color: '#DDA0DD',
      items: purchasedItems.map(item => ({
        id: item.id,
        imageUrl: item.imageUrl,
        title: item.title,
        designer: item.designer,
        designerImage: item.designerImage,
        type: 'trending' as const,
      })),
    },
    {
      id: 'moq_status',
      title: 'MOQ Status',
      description: 'Minimum Order Quantity tracking',
      icon: <Package size={24} color="#4ECDC4" />,
      count: moqItems.length,
      color: '#4ECDC4',
      items: moqItems.map(item => ({
        id: item.id,
        imageUrl: item.imageUrl,
        title: item.title,
        designer: item.designer,
        designerImage: item.designerImage,
        type: 'moq' as const,
      })),
    },
    {
      id: 'achievements',
      title: 'Achievements',
      description: 'Style milestones and badges',
      icon: <Award size={24} color="#FFB347" />,
      count: 7,
      color: '#FFB347',
      items: generateMockItems('achievement', 7),
    },
    {
      id: 'style_goals',
      title: 'Style Goals',
      description: 'Your fashion objectives',
      icon: <Target size={24} color="#FF69B4" />,
      count: 3,
      color: '#FF69B4',
      items: generateMockItems('goal', 3),
    },
  ];

  // Generate mock items for each category
  function generateMockItems(type: HistoryItem['type'], count: number): HistoryItem[] {
    const clothingItems = [
      'Blue Shirt', 'Black Dress', 'White Sneakers', 'Denim Jacket', 'Red Sweater',
      'Gray Pants', 'Floral Blouse', 'Leather Boots', 'Striped Top', 'Navy Blazer',
      'Green Hoodie', 'Pink Skirt', 'Brown Coat', 'Yellow Cardigan', 'Purple Scarf'
    ];
    
    const designers = [
      'Emma Chen', 'Marcus Johnson', 'Sofia Rodriguez', 'David Kim', 'Isabella Brown',
      'Alex Thompson', 'Maya Patel', 'James Wilson', 'Zoe Martinez', 'Ryan Lee'
    ];

    return Array.from({ length: count }, (_, index) => ({
      id: `${type}-${index + 1}`,
      imageUrl: `https://picsum.photos/400/600?random=${type}-${index}`,
      title: clothingItems[index % clothingItems.length],
      designer: designers[index % designers.length],
      designerImage: `https://picsum.photos/100/100?random=designer-${index}`,
      type,
    }));
  }

  const handleCategoryPress = (categoryId: string) => {
    // Navigate to category detail screen
    router.push(`/history/${categoryId}`);
  };

  const handleItemPress = (item: HistoryItem) => {
    // Navigate to item detail screen
    console.log('Item pressed:', item);
  };

  const renderCategorySection = (category: HistoryCategory) => {
    const displayItems = category.items.slice(0, 10); // Show first 10 items like "New in Town"

    return (
      <View key={category.id} style={styles.categorySection}>
        {/* Category Headline - Same style as "New in Town" */}
        <TouchableOpacity
          style={styles.categoryHeadlineContainer}
          onPress={() => handleCategoryPress(category.id)}
          activeOpacity={0.7}
        >
          <Text style={styles.categoryHeadline}>{category.title}</Text>
          <ChevronRight size={16} color="#666666" />
        </TouchableOpacity>

        {/* Horizontal Carousel - Same as "New in Town" */}
        <View style={styles.carouselContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.carouselScrollView}
            contentContainerStyle={styles.carouselContent}
            pagingEnabled={false}
            decelerationRate="fast"
          >
            {displayItems.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.carouselItem,
                  index > 0 && { marginLeft: responsiveSize(8) }
                ]}
                onPress={() => handleItemPress(item)}
                activeOpacity={0.9}
              >
                <Image source={{ uri: item.imageUrl }} style={styles.carouselItemImage} />
                
                {/* Pinterest-style overlay */}
                <View style={styles.carouselImageOverlay} />
                
                {/* Item info */}
                <View style={styles.carouselItemInfo}>
                  <Text style={styles.carouselItemTitle} numberOfLines={1}>{item.title}</Text>
                  <View style={styles.designerSection}>
                    <Image source={{ uri: item.designerImage }} style={styles.designerImage} />
                    <Text style={styles.designerName} numberOfLines={2}>{item.designer}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
            
            {/* View All Item at the end */}
            {category.items.length > 10 && (
              <TouchableOpacity
                style={styles.viewAllCarouselItem}
                onPress={() => handleCategoryPress(category.id)}
              >
                <View style={[styles.viewAllIconContainer, { backgroundColor: `${category.color}20` }]}>
                  {category.icon}
                </View>
                <Text style={[styles.viewAllCarouselText, { color: category.color }]}>
                  View All
                </Text>
                <Text style={styles.viewAllCarouselCount}>
                  {category.count} items
                </Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.push('/(tabs)/search')}
        >
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your History</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {historyCategories.map(renderCategorySection)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(20),
    paddingVertical: responsiveSize(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  backButton: {
    padding: responsiveSize(8),
    marginLeft: -responsiveSize(8),
  },
  headerTitle: {
    flex: 1,
    fontSize: responsiveSize(20),
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
  },
  headerSpacer: {
    width: responsiveSize(40),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: responsiveSize(40),
  },
  categorySection: {
    marginBottom: responsiveSize(24),
  },
  categoryHeadlineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: responsiveSize(20),
    marginBottom: responsiveSize(12),
  },
  categoryHeadline: {
    fontSize: responsiveSize(18),
    fontWeight: '700',
    color: '#111827',
    flex: 1,
  },
  carouselContainer: {
    marginBottom: responsiveSize(8),
  },
  carouselScrollView: {
    height: responsiveSize(220), // Increased height to show full postcard
  },
  carouselContent: {
    paddingHorizontal: responsiveSize(16),
    alignItems: 'flex-start',
  },
  carouselItem: {
    width: responsiveSize(120), // Increased width to show full postcard
    backgroundColor: '#ffffff',
    borderRadius: responsiveSize(8),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  carouselItemImage: {
    width: '100%',
    height: responsiveSize(160), // Increased height to show full image
    resizeMode: 'cover',
  },
  carouselImageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: responsiveSize(60),
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  carouselItemInfo: {
    paddingTop: responsiveSize(2),
    paddingRight: responsiveSize(8),
    paddingBottom: responsiveSize(2), // Minimal bottom padding
    paddingLeft: responsiveSize(2),   // Minimal left padding for designer image
    height: responsiveSize(60),
    justifyContent: 'space-between',
  },
  carouselItemTitle: {
    fontSize: responsiveSize(11),
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    lineHeight: responsiveSize(13),
    marginBottom: responsiveSize(4),
  },
  designerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    flex: 1,
  },
  designerImage: {
    width: responsiveSize(36),
    height: responsiveSize(36),
    borderRadius: responsiveSize(4),
    backgroundColor: '#f3f4f6',
    marginRight: responsiveSize(6),
  },
  designerName: {
    fontSize: responsiveSize(9),
    fontWeight: '500',
    color: '#6b7280',
    lineHeight: responsiveSize(11),
    flex: 1,
  },
  viewAllCarouselItem: {
    width: responsiveSize(120),
    height: responsiveSize(220),
    backgroundColor: '#f9fafb',
    borderRadius: responsiveSize(8),
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: responsiveSize(8),
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
  },
  viewAllIconContainer: {
    width: responsiveSize(40),
    height: responsiveSize(40),
    borderRadius: responsiveSize(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: responsiveSize(8),
  },
  viewAllCarouselText: {
    fontSize: responsiveSize(12),
    fontWeight: '600',
    marginBottom: responsiveSize(2),
  },
  viewAllCarouselCount: {
    fontSize: responsiveSize(10),
    color: '#6b7280',
  },
});
