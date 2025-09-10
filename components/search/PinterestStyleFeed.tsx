import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
  Text,
  Dimensions,
  Image,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Filter, TrendingUp } from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';
import SuperVoteButton from '../ui/SuperVoteButton';
import { 
  getAllSearchFeedItems, 
  filterSearchItems, 
  getMustHaveItems, 
  getPersonalizedFeed,
  type SearchFeedItem as MockSearchFeedItem 
} from '../../constants/mockSearchData';

const { width: screenWidth } = Dimensions.get('window');
const itemWidth = (screenWidth - responsiveSize(48)) / 2; // 2 columns with margins

// Use the mock data interface
type FeedItem = MockSearchFeedItem;

interface PinterestStyleFeedProps {
  searchQuery?: string;
  category?: string;
  filters?: Record<string, any>;
  onItemPress?: (item: FeedItem) => void;
}

export default function PinterestStyleFeed({
  searchQuery = '',
  category = '',
  filters = {},
  onItemPress,
}: PinterestStyleFeedProps) {
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [showMustHaves, setShowMustHaves] = useState(false);
  
  const scrollViewRef = useRef<ScrollView>(null);
  const sessionId = useRef(Date.now().toString());

  useEffect(() => {
    loadFeed(true);
  }, [searchQuery, category, filters]);

  const recordView = async (item: FeedItem, viewDuration: number = 0) => {
    // Mock implementation - in real app this would track analytics
    console.log('View recorded:', item.id, viewDuration);
  };

  const recordSearch = async (query: string, resultsCount: number) => {
    // Mock implementation - in real app this would track search analytics
    console.log('Search recorded:', query, resultsCount);
  };

  const getPersonalizedFeedData = async (userId: string, limit: number, offset: number) => {
    try {
      // Use mock personalized feed
      const personalizedItems = getPersonalizedFeed(userId, limit);
      return personalizedItems.slice(offset, offset + limit);
    } catch (error) {
      console.error('Error getting personalized feed:', error);
      return [];
    }
  };

  const getMustHaveItemsData = async (limit: number) => {
    try {
      // Use mock must-have items
      return getMustHaveItems(limit);
    } catch (error) {
      console.error('Error getting must-have items:', error);
      return [];
    }
  };

  const loadFeed = async (reset: boolean = false) => {
    if (loading && !reset) return;
    
    setLoading(true);
    if (reset) {
      setPage(0);
      setHasMore(true);
    }

    try {
      let newItems: FeedItem[] = [];

      if (showMustHaves) {
        // Load must-have items (trending with high super votes)
        newItems = await getMustHaveItemsData(20);
        console.log('Loaded must-have items', { count: newItems.length });
      } else {
        // Load personalized recommendations (mock user ID)
        newItems = await getPersonalizedFeedData('mock_user', 20, reset ? 0 : page * 20);
        console.log('Loaded personalized feed', { count: newItems.length });
      }

      // Apply search and filters
      if (searchQuery || Object.keys(filters).length > 0) {
        newItems = filterSearchItems(newItems, searchQuery, filters);
      }

      // Record search if there was a query
      if (searchQuery) {
        await recordSearch(searchQuery, newItems.length);
      }

      if (reset) {
        setItems(newItems);
      } else {
        setItems(prev => [...prev, ...newItems]);
      }

      setHasMore(newItems.length === 20);
      setPage(prev => prev + 1);
    } catch (error) {
      console.error('Error loading feed:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadFeed(true);
  }, []);

  const handleItemPress = (item: FeedItem) => {
    recordView(item, 1000); // Assume 1 second view for tap
    onItemPress?.(item);
  };

  const handleLike = async (item: FeedItem) => {
    try {
      // Mock like toggle - update local state only
      setItems(prev => prev.map(i => 
        i.id === item.id ? { ...i, isLiked: !i.isLiked, likes: i.likes + (i.isLiked ? -1 : 1) } : i
      ));
      console.log('Like toggled for item:', item.id);
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleSuperVote = async (item: FeedItem) => {
    // Super vote handled by SuperVoteButton component
    setItems(prev => prev.map(i => 
      i.id === item.id ? { ...i, superVotes: i.superVotes + 1, likes: i.likes + 3 } : i
    ));
  };

  const renderItem = (item: FeedItem, index: number) => {
    const itemHeight = 200 + Math.random() * 100; // Pinterest-style varying heights

    return (
      <TouchableOpacity
        key={`${item.id}-${index}`}
        style={[styles.itemContainer, { height: itemHeight }]}
        onPress={() => handleItemPress(item)}
        activeOpacity={0.9}
      >
        <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
        
        {/* Must-have badge */}
        {item.recommendationReason === 'must_have' && (
          <View style={styles.mustHaveBadge}>
            <TrendingUp size={12} color="#FF6B35" />
            <Text style={styles.mustHaveText}>Must-Have</Text>
          </View>
        )}

        {/* Item overlay */}
        <View style={styles.itemOverlay}>
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle} numberOfLines={2}>
              {item.title}
            </Text>
            {item.brand && (
              <Text style={styles.itemBrand}>{item.brand}</Text>
            )}
            {item.price && (
              <Text style={styles.itemPrice}>£{item.price}</Text>
            )}
          </View>

          <SuperVoteButton
            itemType={item.type}
            itemId={item.id}
            isLiked={item.isLiked}
            likesCount={item.likes}
            superVotesCount={item.superVotes}
            onLike={() => handleLike(item)}
            onSuperVote={() => handleSuperVote(item)}
            size="small"
          />
        </View>
      </TouchableOpacity>
    );
  };

  const renderColumn = (columnItems: FeedItem[], columnIndex: number) => (
    <View key={columnIndex} style={styles.column}>
      {columnItems.map((item, index) => renderItem(item, index))}
    </View>
  );

  // Split items into two columns
  const leftColumn = items.filter((_, index) => index % 2 === 0);
  const rightColumn = items.filter((_, index) => index % 2 === 1);

  return (
    <SafeAreaView style={styles.container}>
      {/* Category toggle */}
      <View style={styles.categoryToggle}>
        <TouchableOpacity
          style={[styles.categoryButton, !showMustHaves && styles.categoryButtonActive]}
          onPress={() => {
            setShowMustHaves(false);
            loadFeed(true);
          }}
        >
          <Text style={[styles.categoryButtonText, !showMustHaves && styles.categoryButtonTextActive]}>
            For You
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.categoryButton, showMustHaves && styles.categoryButtonActive]}
          onPress={() => {
            setShowMustHaves(true);
            loadFeed(true);
          }}
        >
          <TrendingUp size={16} color={showMustHaves ? '#FF6B35' : '#6B7280'} />
          <Text style={[styles.categoryButtonText, showMustHaves && styles.categoryButtonTextActive]}>
            Must-Have
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onScroll={({ nativeEvent }) => {
          const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
          const isCloseToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 1000;
          
          if (isCloseToBottom && hasMore && !loading) {
            loadFeed();
          }
        }}
        scrollEventThrottle={400}
      >
        <View style={styles.feedContainer}>
          {renderColumn(leftColumn, 0)}
          {renderColumn(rightColumn, 1)}
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#8B5CF6" />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  categoryToggle: {
    flexDirection: 'row',
    paddingHorizontal: responsiveSize(24),
    paddingVertical: responsiveSize(12),
    backgroundColor: '#F9FAFB',
  },
  categoryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: responsiveSize(8),
    paddingHorizontal: responsiveSize(16),
    borderRadius: responsiveSize(20),
    marginHorizontal: responsiveSize(4),
  },
  categoryButtonActive: {
    backgroundColor: '#FEF3F2',
  },
  categoryButtonText: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: '#6B7280',
    marginLeft: responsiveSize(4),
  },
  categoryButtonTextActive: {
    color: '#FF6B35',
  },
  scrollView: {
    flex: 1,
  },
  feedContainer: {
    flexDirection: 'row',
    paddingHorizontal: responsiveSize(12),
    paddingTop: responsiveSize(12),
  },
  column: {
    flex: 1,
    paddingHorizontal: responsiveSize(6),
  },
  itemContainer: {
    backgroundColor: '#ffffff',
    borderRadius: responsiveSize(12),
    marginBottom: responsiveSize(12),
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  itemImage: {
    width: '100%',
    flex: 1,
    resizeMode: 'cover',
  },
  mustHaveBadge: {
    position: 'absolute',
    top: responsiveSize(8),
    right: responsiveSize(8),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 107, 53, 0.9)',
    paddingHorizontal: responsiveSize(6),
    paddingVertical: responsiveSize(4),
    borderRadius: responsiveSize(12),
  },
  mustHaveText: {
    fontSize: responsiveSize(10),
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: responsiveSize(2),
  },
  itemOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: responsiveSize(12),
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  itemInfo: {
    flex: 1,
    marginRight: responsiveSize(8),
  },
  itemTitle: {
    fontSize: responsiveSize(12),
    fontWeight: '500',
    color: '#ffffff',
    marginBottom: responsiveSize(2),
  },
  itemBrand: {
    fontSize: responsiveSize(10),
    color: '#D1D5DB',
    marginBottom: responsiveSize(2),
  },
  itemPrice: {
    fontSize: responsiveSize(12),
    fontWeight: '600',
    color: '#10B981',
  },
  loadingContainer: {
    paddingVertical: responsiveSize(20),
    alignItems: 'center',
  },
});

