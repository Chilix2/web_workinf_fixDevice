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
import { router, useLocalSearchParams } from 'expo-router';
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
  Filter,
  Grid3X3,
  List
} from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';
import { useUserInteraction } from '../../contexts/UserInteractionContext';

const { width } = Dimensions.get('window');
const itemWidth = (width - responsiveSize(48)) / 2; // 2 columns with margins

interface HistoryItem {
  id: string;
  imageUrl: string;
  title: string;
  designer: string;
  designerImage: string;
  timestamp: Date;
  type: string;
}

interface CategoryConfig {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

export default function CategoryDetailScreen() {
  const { category } = useLocalSearchParams<{ category: string }>();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'week' | 'year'>('week');
  const { getHistoryByCategory } = useUserInteraction();

  // Category configurations
  const categoryConfigs: Record<string, CategoryConfig> = {
    upvoted: {
      title: 'Upvoted Items',
      description: 'Items you\'ve liked and saved',
      icon: <Heart size={24} color="#FF6B6B" fill="#FF6B6B" />,
      color: '#FF6B6B',
    },
    viewed_recently: {
      title: 'Recently Viewed',
      description: 'Your browsing history',
      icon: <Eye size={24} color="#45B7D1" />,
      color: '#45B7D1',
    },
    saved_collections: {
      title: 'Saved Collections',
      description: 'Curated style collections',
      icon: <Bookmark size={24} color="#96CEB4" />,
      color: '#96CEB4',
    },
    following: {
      title: 'Following',
      description: 'Designers and brands you follow',
      icon: <User size={24} color="#FFEAA7" />,
      color: '#FFEAA7',
    },
    trending: {
      title: 'Your Trends',
      description: 'Personalized trending items',
      icon: <TrendingUp size={24} color="#DDA0DD" />,
      color: '#DDA0DD',
    },
    moq_status: {
      title: 'MOQ Status',
      description: 'Minimum Order Quantity tracking',
      icon: <Package size={24} color="#4ECDC4" />,
      color: '#4ECDC4',
    },
    achievements: {
      title: 'Achievements',
      description: 'Style milestones and badges',
      icon: <Award size={24} color="#FFB347" />,
      color: '#FFB347',
    },
    style_goals: {
      title: 'Style Goals',
      description: 'Your fashion objectives',
      icon: <Target size={24} color="#FF69B4" />,
      color: '#FF69B4',
    },
  };

  const currentCategory = categoryConfigs[category || 'upvoted'];

  // Generate mock items for the category
  const generateCategoryItems = (categoryType: string, count: number): HistoryItem[] => {
    const clothingItems = [
      'Blue Shirt', 'Black Dress', 'White Sneakers', 'Denim Jacket', 'Red Sweater',
      'Gray Pants', 'Floral Blouse', 'Leather Boots', 'Striped Top', 'Navy Blazer',
      'Green Hoodie', 'Pink Skirt', 'Brown Coat', 'Yellow Cardigan', 'Purple Scarf',
      'Beige Trousers', 'Silk Blouse', 'Canvas Shoes', 'Wool Sweater', 'Cotton Dress'
    ];
    
    const designers = [
      'Emma Chen', 'Marcus Johnson', 'Sofia Rodriguez', 'David Kim', 'Isabella Brown',
      'Alex Thompson', 'Maya Patel', 'James Wilson', 'Zoe Martinez', 'Ryan Lee',
      'Aria Singh', 'Lucas Garcia', 'Nina Kowalski', 'Omar Hassan', 'Chloe Dubois'
    ];

    const now = new Date();
    
    return Array.from({ length: count }, (_, index) => {
      // Generate timestamps for different time periods
      let timestamp: Date;
      const timeCategory = index % 3;
      
      if (timeCategory === 0) {
        // Today (0-24 hours ago)
        timestamp = new Date(now.getTime() - Math.random() * 24 * 60 * 60 * 1000);
      } else if (timeCategory === 1) {
        // This week (1-7 days ago)
        timestamp = new Date(now.getTime() - (1 + Math.random() * 6) * 24 * 60 * 60 * 1000);
      } else {
        // This year (1-365 days ago)
        timestamp = new Date(now.getTime() - (7 + Math.random() * 358) * 24 * 60 * 60 * 1000);
      }

      return {
        id: `${categoryType}-${index + 1}`,
        imageUrl: `https://picsum.photos/400/600?random=${categoryType}-${index}`,
        title: clothingItems[index % clothingItems.length],
        designer: designers[index % designers.length],
        designerImage: `https://picsum.photos/100/100?random=designer-${index}`,
        timestamp,
        type: categoryType,
      };
    });
  };

  // Get real data from context based on category
  const getRealCategoryData = (categoryId: string): HistoryItem[] => {
    const categoryMap: Record<string, any> = {
      'upvoted': 'upvoted',
      'viewed_recently': 'recently_viewed',
      'saved_collections': 'saved',
      'shared': 'shared',
      'purchased': 'purchased',
      'moq_status': 'moq_status',
    };
    
    const contextCategory = categoryMap[categoryId];
    if (!contextCategory) return [];
    
    const contextItems = getHistoryByCategory(contextCategory);
    return contextItems.map(item => ({
      id: item.id,
      imageUrl: item.imageUrl,
      title: item.title,
      designer: item.designer,
      designerImage: item.designerImage,
      timestamp: item.timestamp,
      type: categoryId,
    }));
  };

  const [items] = useState<HistoryItem[]>(getRealCategoryData(category || 'upvoted'));

  const handleItemPress = (item: HistoryItem) => {
    // Navigate to item detail screen
    console.log('Item pressed:', item);
  };

  // Function to format timestamp like Instagram
  const formatTimestamp = (timestamp: Date): string => {
    const now = new Date();
    const diffInMs = now.getTime() - timestamp.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const diffInWeeks = Math.floor(diffInDays / 7);

    if (diffInHours < 24) {
      if (diffInHours < 1) return 'Just now';
      return `${diffInHours}h`;
    } else if (diffInDays < 7) {
      return `${diffInDays}d`;
    } else if (diffInWeeks < 52) {
      return `${diffInWeeks}w`;
    } else {
      return `${Math.floor(diffInWeeks / 52)}y`;
    }
  };

  // Function to categorize items by time period
  const categorizeItemsByTime = (items: HistoryItem[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    const yearAgo = new Date(today.getTime() - 365 * 24 * 60 * 60 * 1000);

    const todayItems = items.filter(item => item.timestamp >= today);
    const weekItems = items.filter(item => item.timestamp < today && item.timestamp >= weekAgo);
    const yearItems = items.filter(item => item.timestamp < weekAgo && item.timestamp >= yearAgo);

    return { todayItems, weekItems, yearItems };
  };

  const { todayItems, weekItems, yearItems } = categorizeItemsByTime(items);

  const renderGridItem = (item: HistoryItem, index: number) => {
    const height = 280; // Fixed height to accommodate new layout

    return (
      <TouchableOpacity
        key={item.id}
        style={[
          styles.gridItem,
          { width: itemWidth, height }
        ]}
        onPress={() => handleItemPress(item)}
        activeOpacity={0.9}
      >
        <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
        
        {/* Pinterest-style overlay */}
        <View style={styles.imageOverlay} />
        
        {/* Item info */}
        <View style={styles.itemInfo}>
          <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
          <View style={styles.designerSection}>
            <Image source={{ uri: item.designerImage }} style={styles.designerImage} />
            <Text style={styles.designerName} numberOfLines={2}>{item.designer}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderListItem = (item: HistoryItem, index: number) => {
    return (
      <TouchableOpacity
        key={item.id}
        style={styles.listItem}
        onPress={() => handleItemPress(item)}
        activeOpacity={0.9}
      >
        <View style={styles.listItemImageContainer}>
          <Image source={{ uri: item.imageUrl }} style={styles.listItemImage} />
        </View>
        
        <View style={styles.listItemInfo}>
          <Text style={styles.listItemTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.listDesignerSection}>
            <Image source={{ uri: item.designerImage }} style={styles.listDesignerImage} />
            <Text style={styles.listDesignerName} numberOfLines={2}>{item.designer}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderTimeSection = (title: string, items: HistoryItem[]) => {
    if (items.length === 0) return null;

    return (
      <View key={title} style={styles.timeSection}>
        <Text style={styles.timeSectionTitle}>{title}</Text>
        {viewMode === 'grid' ? (
          <View style={styles.gridContainer}>
            <View style={styles.gridColumn}>
              {items.filter((_, index) => index % 2 === 0).map(renderGridItem)}
            </View>
            <View style={styles.gridColumn}>
              {items.filter((_, index) => index % 2 === 1).map(renderGridItem)}
            </View>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {items.map(renderListItem)}
          </View>
        )}
      </View>
    );
  };

  const renderContent = () => {
    return (
      <View>
        {renderTimeSection('Today', todayItems)}
        {renderTimeSection('This Week', weekItems)}
        {renderTimeSection('Earlier', yearItems)}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.push('/(tabs)/history')}
        >
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{currentCategory.title}</Text>
          <Text style={styles.headerSubtitle}>{items.length} items</Text>
        </View>
        <View style={styles.headerSpacer} />
      </View>


      {/* Filters and View Controls */}
      <View style={styles.filtersContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersContent}>
          <TouchableOpacity
            style={[styles.filterChip, sortBy === 'week' && { backgroundColor: currentCategory.color }]}
            onPress={() => setSortBy('week')}
          >
            <Text style={[styles.filterChipText, sortBy === 'week' && styles.activeFilterText]}>Week</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterChip, sortBy === 'year' && { backgroundColor: currentCategory.color }]}
            onPress={() => setSortBy('year')}
          >
            <Text style={[styles.filterChipText, sortBy === 'year' && styles.activeFilterText]}>Year</Text>
          </TouchableOpacity>
        </ScrollView>
        
        {/* Grid Layout Toggles */}
        <View style={styles.viewToggleContainer}>
          <TouchableOpacity
            style={[styles.viewToggleButton, viewMode === 'grid' && styles.activeViewToggle]}
            onPress={() => setViewMode('grid')}
          >
            <Grid3X3 size={18} color={viewMode === 'grid' ? currentCategory.color : '#6b7280'} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.viewToggleButton, viewMode === 'list' && styles.activeViewToggle]}
            onPress={() => setViewMode('list')}
          >
            <List size={18} color={viewMode === 'list' ? currentCategory.color : '#6b7280'} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderContent()}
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '700',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: responsiveSize(12),
    color: '#6b7280',
    marginTop: responsiveSize(2),
  },
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: responsiveSize(8),
    marginLeft: responsiveSize(4),
    borderRadius: responsiveSize(8),
  },
  activeActionButton: {
    backgroundColor: '#f3f4f6',
  },
  categoryBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(20),
    paddingVertical: responsiveSize(16),
    marginHorizontal: responsiveSize(20),
    marginVertical: responsiveSize(16),
    borderRadius: responsiveSize(16),
  },
  categoryIconLarge: {
    width: responsiveSize(56),
    height: responsiveSize(56),
    borderRadius: responsiveSize(16),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: responsiveSize(16),
  },
  categoryBannerInfo: {
    flex: 1,
  },
  categoryBannerTitle: {
    fontSize: responsiveSize(20),
    fontWeight: '700',
    color: '#111827',
    marginBottom: responsiveSize(4),
  },
  categoryBannerDescription: {
    fontSize: responsiveSize(14),
    color: '#6b7280',
  },
  filtersContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: responsiveSize(8),
    paddingHorizontal: responsiveSize(20),
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  filtersContent: {
    flexDirection: 'row',
  },
  viewToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    borderRadius: responsiveSize(8),
    padding: responsiveSize(2),
  },
  viewToggleButton: {
    padding: responsiveSize(6),
    borderRadius: responsiveSize(6),
    marginHorizontal: responsiveSize(1),
  },
  activeViewToggle: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  filterChip: {
    paddingHorizontal: responsiveSize(16),
    paddingVertical: responsiveSize(8),
    borderRadius: responsiveSize(20),
    backgroundColor: '#f3f4f6',
    marginRight: responsiveSize(8),
  },
  filterChipText: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#6b7280',
  },
  activeFilterText: {
    color: 'white',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: responsiveSize(40),
  },
  gridContainer: {
    flexDirection: 'row',
    paddingHorizontal: responsiveSize(16),
    paddingTop: responsiveSize(16),
  },
  gridColumn: {
    flex: 1,
    paddingHorizontal: responsiveSize(4),
  },
  gridItem: {
    backgroundColor: '#ffffff',
    borderRadius: responsiveSize(12),
    marginBottom: responsiveSize(16),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImage: {
    width: '100%',
    height: responsiveSize(200),
    resizeMode: 'cover',
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: responsiveSize(80),
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  itemInfo: {
    paddingTop: responsiveSize(8),
    paddingRight: responsiveSize(8),
    paddingBottom: responsiveSize(2),
    paddingLeft: responsiveSize(2),
    height: responsiveSize(80),
    justifyContent: 'space-between',
  },
  itemTitle: {
    fontSize: responsiveSize(12),
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    lineHeight: responsiveSize(14),
    marginBottom: responsiveSize(4),
  },
  designerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    flex: 1,
  },
  designerImage: {
    width: responsiveSize(32),
    height: responsiveSize(32),
    borderRadius: responsiveSize(4),
    backgroundColor: '#f3f4f6',
    marginRight: responsiveSize(6),
  },
  designerName: {
    fontSize: responsiveSize(11), // Increased from 9 to 11 (1 size smaller than 12px headline)
    fontWeight: '500',
    color: '#6b7280',
    lineHeight: responsiveSize(13),
    flex: 1,
  },
  timeSection: {
    marginBottom: responsiveSize(32),
  },
  timeSectionTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '700',
    color: '#111827',
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(20),
  },
  listContainer: {
    paddingHorizontal: responsiveSize(20),
    paddingTop: responsiveSize(16),
  },
  listItem: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: responsiveSize(12),
    marginBottom: responsiveSize(16),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  listItemImageContainer: {
    position: 'relative',
  },
  listItemImage: {
    width: responsiveSize(100),
    height: responsiveSize(120),
    resizeMode: 'cover',
  },
  listItemInfo: {
    flex: 1,
    padding: responsiveSize(12),
    justifyContent: 'space-between',
  },
  listItemTitle: {
    fontSize: responsiveSize(14),
    fontWeight: '600',
    color: '#111827',
    marginBottom: responsiveSize(8),
    lineHeight: responsiveSize(18),
  },
  listDesignerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  listDesignerImage: {
    width: responsiveSize(28),
    height: responsiveSize(28),
    borderRadius: responsiveSize(4),
    backgroundColor: '#f3f4f6',
    marginRight: responsiveSize(8),
  },
  listDesignerName: {
    fontSize: responsiveSize(11),
    fontWeight: '500',
    color: '#6b7280',
    lineHeight: responsiveSize(13),
    flex: 1,
  },
});
