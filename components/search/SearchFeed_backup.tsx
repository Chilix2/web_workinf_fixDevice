import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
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
  TextInput,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, Filter, TrendingUp, Play, Heart, X, Clock, ChevronDown, Volume2, VolumeX, Maximize2 } from 'lucide-react-native';
import { Video, ResizeMode } from 'expo-av';
import { useRouter } from 'expo-router';
import Carousel from 'react-native-reanimated-carousel';
import PexelsVideoPost from '../ui/PexelsVideoPost';
import SortModal, { SortOption } from './SortModal';
import NoResultsState from './NoResultsState';
import SearchLoadingState from './SearchLoadingState';
import SearchBar from '../ui/SearchBar';
import { searchUsers, searchDesigners, searchAllUsers, searchDesignerPosts } from '../../constants/mockUserSearchData';
import { responsiveSize } from '../../utils/screenUtils';
import { BareUpvoteIcon, PlaybackSpeedBold } from '../ui/ActionIcons';
import { activeTheme } from '../../constants/themes';
import { formatSocialNumber } from '../../utils/formatters';
import { 
  getAllSearchFeedItems, 
  filterSearchItems, 
  getMustHaveItems, 
  getPersonalizedFeed,
  type SearchFeedItem as MockSearchFeedItem 
} from '../../constants/mockSearchData';
import { generateDesignerSpotlightFeed, getSpotlightAspectRatio } from '../../utils/designerSpotlightGenerator';
import { SpotlightFeedItem } from '../../constants/designerSpotlightTypes';
import { useUserInteraction } from '../../contexts/UserInteractionContext';

const { width: screenWidth } = Dimensions.get('window');
const itemWidth = responsiveSize(182); // Fixed 182px width for image content
const containerWidth = responsiveSize(190); // Total container width (182px + 4px padding each side)
const SIDE_PADDING = responsiveSize(4); // 4px side padding for 8px gaps between cards
const CARD_GAP = responsiveSize(8); // 8px gap between cards

// Use both mock data and spotlight feed items
type FeedItem = MockSearchFeedItem | SpotlightFeedItem;

// Type guard functions
const isSearchFeedItem = (item: FeedItem): item is MockSearchFeedItem => {
  return 'setId' in item;
};

const isSpotlightFeedItem = (item: FeedItem): item is SpotlightFeedItem => {
  return 'spotlightType' in item;
};

interface SearchFeedProps {
  searchQuery?: string;
  category?: string;
  selectedCategory?: string;
  filters?: Record<string, any>;
  onItemPress?: (item: FeedItem) => void;
  onSearchChange?: (query: string) => void;
  onFilterPress?: () => void;
  onHistoryPress?: () => void;
  onClearFilters?: () => void;
  recentSearches?: string[];
  trendingSearches?: string[];
}

export default function SearchFeed({ 
  searchQuery = '',
  category = '',
  selectedCategory = '',
  filters = {},
  onItemPress,
  onSearchChange,
  onFilterPress,
  onHistoryPress,
  onClearFilters,
  recentSearches = [],
  trendingSearches = [],
}: SearchFeedProps) {
  const router = useRouter();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const ITEMS_PER_PAGE = 21; // 21 items = 3 full 7-layout cycles (3×7=21)
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const MAX_RETRIES = 3;
  const [sortOption, setSortOption] = useState<string>('relevance');
  const [showSortModal, setShowSortModal] = useState(false);
  const [hasSearchResults, setHasSearchResults] = useState(false);
  
  // Stable storage for feed caching
  const [feedCache, setFeedCache] = useState(new Map<number, FeedItem[]>());
  const [loadedPages, setLoadedPages] = useState(new Set([0]));
  const [scrollPosition, setScrollPosition] = useState(0);
  
  // Video playback state - simplified like home feed
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [isVideoMuted, setIsVideoMuted] = useState(true);
  
  const scrollViewRef = useRef<ScrollView>(null);
  const sessionId = useRef(Date.now().toString());
  const { toggleLike, isLiked, addToHistory } = useUserInteraction();

  useEffect(() => {
    // Reset hasSearchResults when search is cleared
    if (!searchQuery) {
      setHasSearchResults(false);
    }
  }, [searchQuery]);

  // Generate stable feed items with proper 7-layout pattern cycling
  const generateStableFeedItems = useCallback((page: number, itemsPerPage: number = 21) => {
    const items: FeedItem[] = [];
    const startIndex = page * itemsPerPage;
    
    // 7-layout pattern cycle: 3.1 → 4.1 → 3.01wmc → 5.0 → Theme Strip → 3w2m → Collection
    const layoutPattern = ['set_31', 'set_41', 'set_301wmc', 'set_50', 'theme_strip', 'set_3w2m', 'collection'];
    const itemsPerLayout = [3, 4, 4, 5, 0, 3, 0]; // Items needed per layout (0 = highlight, no items needed)
    
    let itemIndex = startIndex;
    const cycleNumber = Math.floor(page / 3); // Which cycle we're in
    
    // Generate 3 full cycles per page (3×7=21 layouts)
    for (let cycle = 0; cycle < 3; cycle++) {
      for (let layoutIndex = 0; layoutIndex < layoutPattern.length; layoutIndex++) {
        const layoutType = layoutPattern[layoutIndex];
        const itemCount = itemsPerLayout[layoutIndex];
        
        if (itemCount > 0) { // Skip highlights
          for (let i = 0; i < itemCount; i++) {
            const designerIndex = itemIndex % 4;
            const designerNames = ['Luna', 'Elena', 'Marco', 'Zara'];
            const designerIds = ['d_vintage_luna', 'd_vintage_elena', 'd_vintage_marco', 'd_vintage_zara'];
            
            // Generate proper setId based on layout pattern and cycle
            let setId = layoutType;
            if (layoutType === 'set_31') {
              const setVariant = ((cycleNumber + cycle) % 4) + 1; // Cycle through 31, 32, 33, 34
              setId = `set_3${setVariant}`;
            } else if (layoutType === 'set_41') {
              const setVariant = ((cycleNumber + cycle) % 4) + 1; // Cycle through 41, 42, 43, 44
              setId = `set_4${setVariant}`;
            } else if (layoutType === 'set_301wmc') {
              const setVariant = ((cycleNumber + cycle) % 2) + 1; // Cycle through 301wmc, 302wmc
              setId = `set_30${setVariant}wmc`;
            }
            
            items.push({
              id: `stable_${page}_${cycle}_${layoutIndex}_${i}`,
              user_id: designerIds[designerIndex],
              username: designerNames[designerIndex].toLowerCase() + '_vintage',
              imageUrl: `https://via.placeholder.com/400x600/6B7280/FFFFFF?text=P${page + 1}+C${cycle + 1}+L${layoutIndex + 1}+I${i + 1}`,
              title: `Stable Content Page ${page + 1} Cycle ${cycle + 1} Layout ${layoutIndex + 1} Item ${i + 1}`,
              upvotes: 50 + (itemIndex % 100),
              downvotes: 2 + (itemIndex % 10),
              superVotes: 10 + (itemIndex % 20),
              isLiked: false,
              isDisliked: false,
              recommendationScore: 0.7 + ((itemIndex % 30) / 100),
              recommendationReason: 'stable' as any,
              setId: setId as any,
              setPosition: i,
              media_urls: [`https://via.placeholder.com/400x600/6B7280/FFFFFF?text=P${page + 1}+C${cycle + 1}+L${layoutIndex + 1}+I${i + 1}`],
              media_types: ['image'],
              caption: `Stable content for page ${page + 1}, cycle ${cycle + 1}, layout ${layoutIndex + 1}, item ${i + 1}`,
              thumbnail_url: `https://via.placeholder.com/400x600/6B7280/FFFFFF?text=P${page + 1}+C${cycle + 1}+L${layoutIndex + 1}+I${i + 1}`,
              outfit_tags: ['stable', 'generated'],
              brand_tags: [designerNames[designerIndex]],
              style_category: 'vintage',
              occasion: 'casual',
              season: 'all',
              likes_count: 50 + (itemIndex % 100),
              comments_count: 5 + (itemIndex % 20),
              shares_count: 2 + (itemIndex % 10),
              saves_count: 10 + (itemIndex % 30),
              views_count: 500 + (itemIndex % 1000),
              user_type: 'designer',
              is_verified: true,
              visibility: 'public',
              comments_enabled: true,
              created_at: new Date(Date.now() - itemIndex * 60000).toISOString(),
              updated_at: new Date(Date.now() - itemIndex * 60000).toISOString(),
              published_at: new Date(Date.now() - itemIndex * 60000).toISOString(),
              type: 'post',
            });
            itemIndex++;
          }
        }
      }
    }
    
    return items;
  }, []);

  // Cache page items
  const cachePageItems = useCallback((page: number, items: FeedItem[]) => {
    setFeedCache(prev => new Map(prev).set(page, items));
    setLoadedPages(prev => new Set(prev).add(page));
  }, []);

  // Get cached items in correct order
  const getCachedItems = useCallback(() => {
    const allItems: FeedItem[] = [];
    const sortedPages = Array.from(loadedPages).sort((a, b) => a - b);
    
    for (const page of sortedPages) {
      const pageItems = feedCache.get(page) || [];
      allItems.push(...pageItems);
    }
    
    return allItems;
  }, [feedCache, loadedPages]);

  // Load feed data with error handling and retry logic
  const loadFeed = useCallback(async () => {
    if (loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔄 Loading feed data...', { searchQuery, category, page, retryCount });
      
      let feedItems: FeedItem[] = [];
      
      if (searchQuery || category) {
        // Search mode - return all results for search, no pagination
        const searchResults = getAllSearchFeedItems();
        feedItems = filterSearchItems(searchResults, searchQuery, category, filters);
        setHasSearchResults(true);
        setHasMore(false); // No pagination for search results
        console.log('🔍 Search results:', feedItems.length);
        setItems(feedItems);
      } else {
        // Discovery mode - stable content with deterministic generation
        if (page === 0) {
          // First page: always return base content
          feedItems = getAllSearchFeedItems();
          console.log('📦 Base content loaded (stable):', feedItems.length);
          cachePageItems(0, feedItems);
          setItems(feedItems);
        } else {
          // Additional pages: generate stable content using page as seed
          const additionalItems = generateStableFeedItems(page, ITEMS_PER_PAGE);
          console.log(`📦 Generated stable content for page ${page + 1}:`, additionalItems.length);
          
          // Cache new page
          cachePageItems(page, additionalItems);
          
          // Get all cached items in order
          const allCachedItems = getCachedItems();
          setItems(allCachedItems);
        }
        setHasSearchResults(false);
        // Set hasMore based on page limit (max 20 pages for stable content)
        setHasMore(page < 19);
      }
      
      // Reset retry count on successful load
      setRetryCount(0);
      
    } catch (error) {
      console.error('❌ Error loading feed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);
      
      // Retry logic for failed requests
      if (retryCount < MAX_RETRIES) {
        console.log(`🔄 Retrying... Attempt ${retryCount + 1}/${MAX_RETRIES}`);
        setRetryCount(prev => prev + 1);
        
        // Exponential backoff: 1s, 2s, 4s
        const retryDelay = Math.pow(2, retryCount) * 1000;
        setTimeout(() => {
          loadFeed();
        }, retryDelay);
      } else {
        console.error('❌ Max retries reached, giving up');
        setHasMore(false); // Stop trying to load more
      }
    } finally {
      setLoading(false);
    }
  }, [searchQuery, category, filters, page, loading, retryCount, generateStableFeedItems, cachePageItems, getCachedItems]);

  // Load initial data
  useEffect(() => {
    console.log('🚀 SearchFeed mounted, loading initial data...');
    setPage(0);
    setItems([]);
    setFeedCache(new Map());
    setLoadedPages(new Set([0]));
    
    // Load initial content without dependency on loadFeed to avoid circular deps
    const loadInitial = async () => {
      if (loading) return;
      
      setLoading(true);
      setError(null);
      
      try {
        console.log('🔄 Loading initial feed data...');
        const feedItems = getAllSearchFeedItems();
        console.log('📦 Base content loaded (stable):', feedItems.length);
        cachePageItems(0, feedItems);
        setItems(feedItems);
        setHasSearchResults(false);
        setHasMore(true);
        setRetryCount(0);
      } catch (error) {
        console.error('❌ Error loading initial feed:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };
    
    loadInitial();
  }, []);

  // Reload when search/category changes
  useEffect(() => {
    console.log('🔄 Search/category changed, reloading...', { searchQuery, category });
    setPage(0);
    setItems([]);
    setHasMore(true);
    setFeedCache(new Map());
    setLoadedPages(new Set([0]));
    loadFeed();
  }, [searchQuery, category, filters]);

  // Handle page changes for pagination
  useEffect(() => {
    if (page > 0) {
      console.log('📄 Page changed, loading more data...', { page });
      loadFeed().finally(() => setLoadingMore(false));
    }
  }, [page, loadFeed]);

  // Robust load more implementation with debouncing
  const loadMoreTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  
  const loadMore = useCallback(() => {
    // Clear any existing timeout to debounce rapid calls
    if (loadMoreTimeoutRef.current) {
      clearTimeout(loadMoreTimeoutRef.current);
    }
    
    loadMoreTimeoutRef.current = setTimeout(() => {
      if (!loading && !loadingMore && hasMore) {
        console.log(`📄 Loading more content - Current page: ${page}`);
        setLoadingMore(true);
        setPage(prev => prev + 1);
      }
    }, 300); // 300ms debounce
  }, [loading, loadingMore, hasMore, page]);

  // Refresh data
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setPage(0);
    setItems([]);
    setHasMore(true);
    setError(null);
    setRetryCount(0);
    setFeedCache(new Map());
    setLoadedPages(new Set([0]));
    loadFeed().finally(() => setRefreshing(false));
  }, [loadFeed]);

  // Handle scroll to detect when to load more with improved threshold
  const handleScroll = useCallback((event: any) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const currentScrollY = contentOffset.y;
    const threshold = 200; // Load more when 200px from bottom
    
    // Save scroll position for potential restoration
    setScrollPosition(currentScrollY);
    
    const isNearBottom = layoutMeasurement.height + currentScrollY >= contentSize.height - threshold;
    
    if (isNearBottom && hasMore && !loading && !loadingMore) {
      loadMore();
    }
  }, [hasMore, loading, loadingMore, loadMore]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (loadMoreTimeoutRef.current) {
        clearTimeout(loadMoreTimeoutRef.current);
      }
    };
  }, []);

  // Auto-activate first video
  useEffect(() => {
    if (items.length > 0) {
      const firstVideo = items.find(item => 
        (isSearchFeedItem(item) && item.media_types?.includes('video')) || 
        item.imageUrl?.includes('videos') || 
        item.imageUrl?.startsWith('pexels:') ||
        item.type?.includes('Video')
      );
      if (firstVideo) {
        setActiveVideoId(firstVideo.id);
      }
    }
  }, [items]);

  // Video control handlers
  const handleMuteToggle = useCallback(() => {
    setIsVideoMuted(!isVideoMuted);
  }, [isVideoMuted]);

  const handleExpandVideo = useCallback((item: any) => {
    console.log('🎬 Expanding video to fullscreen:', item.id);
    router.push(`/video-fullscreen/${item.id}`);
  }, [router]);

  // FIXED: 7-layout repeating pattern
  const renderFeedLayout = () => {
    console.log('renderFeedLayout - 7-layout repeating pattern', { itemCount: items.length });
    
    if (items.length === 0) {
      return (
        <View style={styles.newLayoutContainer}>
          <Text style={styles.newLayoutText}>No content available</Text>
          <Text style={styles.newLayoutSubtext}>Please check back later</Text>
        </View>
      );
    }

    // Group items by their actual setId (not just splitting by 3)
    const itemsBySet = items.reduce((acc, item) => {
      const setId = isSearchFeedItem(item) ? item.setId || 'unknown' : 'spotlight';
      if (!acc[setId]) {
        acc[setId] = [];
      }
      acc[setId].push(item);
      return acc;
    }, {} as Record<string, FeedItem[]>);

    console.log('📊 Items grouped by setId:', Object.keys(itemsBySet).map(setId => `${setId}: ${itemsBySet[setId].length} items`));

    const layouts: React.ReactNode[] = [];
    let layoutCounter = 0;

    // FIXED: 7-layout repeating pattern that cycles infinitely
    const basePattern = ['set_31', 'set_41', 'set_301wmc', 'set_50', 'theme_strip_highlight', 'set_3w2m', 'collection_highlight'];
    
    // Generate repeating pattern based on available items
    const generateRepeatingSetOrder = () => {
      const setOrder: string[] = [];
      const availableSetIds = Object.keys(itemsBySet);
      const maxCycles = Math.ceil(availableSetIds.length / basePattern.length) + 5; // Extra cycles for infinity scroll
      
      for (let cycle = 0; cycle < maxCycles; cycle++) {
        for (let patternIndex = 0; patternIndex < basePattern.length; patternIndex++) {
          const baseSetType = basePattern[patternIndex];
          
          if (baseSetType === 'theme_strip_highlight' || baseSetType === 'collection_highlight') {
            // Highlights always available
            setOrder.push(baseSetType);
          } else if (baseSetType === 'set_31') {
            // Cycle through set_31, set_32, set_33, set_34
            const setVariant = (cycle % 4) + 1;
            const setId = `set_3${setVariant}`;
            if (itemsBySet[setId] && itemsBySet[setId].length > 0) {
              setOrder.push(setId);
            }
          } else if (baseSetType === 'set_41') {
            // Cycle through set_41, set_42, set_43, set_44
            const setVariant = (cycle % 4) + 1;
            const setId = `set_4${setVariant}`;
            if (itemsBySet[setId] && itemsBySet[setId].length > 0) {
              setOrder.push(setId);
            }
          } else if (baseSetType === 'set_301wmc') {
            // Cycle through set_301wmc, set_302wmc
            const setVariant = (cycle % 2) + 1;
            const setId = `set_30${setVariant}wmc`;
            if (itemsBySet[setId] && itemsBySet[setId].length > 0) {
              setOrder.push(setId);
            }
          } else {
            // Other sets (set_50, set_3w2m)
            if (itemsBySet[baseSetType] && itemsBySet[baseSetType].length > 0) {
              setOrder.push(baseSetType);
            }
          }
        }
      }
      
      return setOrder;
    };

    const setOrder = generateRepeatingSetOrder();
    console.log('🔄 Generated 7-layout repeating pattern:', setOrder.slice(0, 21)); // Log first 3 cycles

    setOrder.forEach(setId => {
      const setItems = itemsBySet[setId];
      
      // Handle highlight components that don't need real data
      if (setId === 'collection_highlight' || setId === 'theme_strip_highlight') {
        if (setId === 'collection_highlight') {
          console.log(`🎨 Rendering Collection Highlight`);
          layouts.push(renderCollectionHighlight(layoutCounter));
        } else if (setId === 'theme_strip_highlight') {
          console.log(`🎨 Rendering Theme Strip Highlight`);
          layouts.push(renderThemeStripHighlight(layoutCounter));
        }
        layoutCounter++;
        return;
      }
      
      if (!setItems || setItems.length === 0) {
        console.log(`⚠️ No items found for ${setId}`);
        return;
      }

      // Sort items by setPosition to ensure correct order within each set
      setItems.sort((a, b) => {
        const aPos = isSearchFeedItem(a) ? a.setPosition || 0 : 0;
        const bPos = isSearchFeedItem(b) ? b.setPosition || 0 : 0;
        return aPos - bPos;
      });

      if (setId.startsWith('set_4')) {
        // Set 4 layout: expects 4 items in 2x2 grid with alternating large/square
        if (setItems.length >= 4) {
          console.log(`🎨 Rendering Set 4 layout for ${setId} (${isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight'}) with ${setItems.length} items`);
          layouts.push(renderSet4(setItems.slice(0, 4), layoutCounter));
        } else {
          console.warn(`⚠️ Set 4 (${setId}) has ${setItems.length} items, expected 4`);
        }
      } else if (setId.endsWith('wmc')) {
        // Set 3.01wmc layout: expects multiple items (1 top + multiple sets of 3 for carousel)
        if (setItems.length >= 4) {
          console.log(`🎨 Rendering Set 3.01wmc layout for ${setId} (${isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight'}) with ${setItems.length} items`);
          layouts.push(renderSet301wmc(setItems, layoutCounter));
        } else {
          console.warn(`⚠️ Set 3.01wmc (${setId}) has ${setItems.length} items, expected at least 4`);
        }
      } else if (setId === 'set_50') {
        // Set 5.0 layout: expects 5 items (2 top squares + 1 middle video + 2 bottom squares)
        if (setItems.length >= 5) {
          console.log(`🎨 Rendering Set 5.0 layout for ${setId} (${isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight'}) with ${setItems.length} items`);
          layouts.push(renderSet50(setItems.slice(0, 5), layoutCounter));
        } else {
          console.warn(`⚠️ Set 5.0 (${setId}) has ${setItems.length} items, expected 5`);
        }
      } else if (setId === 'set_3w2m') {
        // Set 3w2m layout: expects 3 items (left vertical + right top square + right bottom square)
        if (setItems.length >= 3) {
          console.log(`🎨 Rendering Set 3w2m layout for ${setId} (${isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight'}) with ${setItems.length} items`);
          layouts.push(renderSet3w2m(setItems.slice(0, 3), layoutCounter));
        } else {
          console.warn(`⚠️ Set 3w2m (${setId}) has ${setItems.length} items, expected 3`);
        }
      } else if (setId.startsWith('set_3')) {
        // Set 3.1 layout: expects 3 items
        if (setItems.length >= 3) {
          console.log(`🎨 Rendering Set 3.1 layout for ${setId} (${isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight'}) with ${setItems.length} items`);
          layouts.push(renderSet31(setItems.slice(0, 3), layoutCounter));
        } else if (setItems.length === 2) {
          layouts.push(renderTwoItemRow(setItems, layoutCounter));
        } else if (setItems.length === 1) {
          layouts.push(renderSingleItem(setItems[0], layoutCounter));
        }
      }
      
      layoutCounter++;
    });

    return layouts;
  };

  // Render Set 3.1 layout: 1 large top + 2 small bottom
  const renderSet31 = (setItems: FeedItem[], setIndex: number) => {
    console.log('🎨 Rendering Set 3.1 layout', { setIndex, itemCount: setItems.length, topItem: setItems[0]?.id });
    
    const [topItem, bottomLeftItem, bottomRightItem] = setItems;

    // Check if top item is a video
    const isTopItemVideo = (isSearchFeedItem(topItem) && topItem.media_types?.includes('video')) || 
                          topItem.imageUrl?.includes('videos') || 
                          topItem.imageUrl?.startsWith('pexels:') ||
                          topItem.type?.includes('Video');

    const isVideoActive = activeVideoId === topItem.id;

    return (
      <View key={`set-3-1-${setIndex}`} style={styles.set31Container}>
        {/* Large top container (same size as 1x1 highlight video) */}
        <TouchableOpacity 
          style={styles.set31TopContainer}
          onPress={() => onItemPress?.(topItem)}
        >
          {isTopItemVideo ? (
            <>
              <PexelsVideoPost
                videoId={(isSearchFeedItem(topItem) && topItem.pexelsVideoId) || 6118045} // Use the pexelsVideoId from the data
                isActive={isVideoActive} // Same as home feed
                viewState="fullscreen" // Same as home feed
                style={styles.set31TopVideoContainer}
              />
              
              {/* Video Controls Overlay */}
              {/* Play Icon - Top Right */}
              <TouchableOpacity 
                style={styles.videoPlayIcon}
                onPress={() => console.log('Play video')}
                activeOpacity={0.8}
              >
                <PlaybackSpeedBold size={responsiveSize(16)} />
              </TouchableOpacity>
              
              {/* Mute/Unmute Icon - Top Left */}
              <TouchableOpacity 
                style={styles.videoMuteIcon}
                onPress={handleMuteToggle}
                activeOpacity={0.8}
              >
                {isVideoMuted ? (
                  <VolumeX size={responsiveSize(16)} color="#fff" />
                ) : (
                  <Volume2 size={responsiveSize(16)} color="#fff" />
                )}
              </TouchableOpacity>
              
              {/* Expand Icon - Below Play Icon */}
              <TouchableOpacity 
                style={styles.videoExpandIcon}
                onPress={() => handleExpandVideo(topItem)}
                activeOpacity={0.8}
              >
                <Maximize2 size={responsiveSize(16)} color="#fff" />
              </TouchableOpacity>
            </>
          ) : (
            <Image source={{ uri: topItem.imageUrl }} style={styles.set31TopImage} />
          )}
          
          <View style={styles.darkOverlay} />
          
          {renderItemOverlays(topItem)}
        </TouchableOpacity>

        {/* Bottom row with 2 smaller containers - using new Luna images */}
        <View style={styles.set31BottomRow}>
          <TouchableOpacity 
            style={styles.set31BottomContainer}
            onPress={() => onItemPress?.(bottomLeftItem)}
          >
            <Image source={{ uri: bottomLeftItem.imageUrl }} style={styles.set31BottomImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(bottomLeftItem)}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.set31BottomContainer}
            onPress={() => onItemPress?.(bottomRightItem)}
          >
            <Image source={{ uri: bottomRightItem.imageUrl }} style={styles.set31BottomImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(bottomRightItem)}
          </TouchableOpacity>
          </View>
        </View>
      );
  };

  // Set 4 layout: 2x2 grid with alternating large/square postcards
  const renderSet4 = (setItems: FeedItem[], setIndex: number) => {
    console.log('🎨 Rendering Set 4 layout with masonry grid', { setIndex, itemCount: setItems.length, designer: isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight' });
    
    const [topLeftItem, topRightItem, bottomLeftItem, bottomRightItem] = setItems;

    return (
      <View key={`set-4-${setIndex}`} style={styles.set4MasonryContainer}>
        {/* Top row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: responsiveSize(8) }}>
          {/* Top Left - Large postcard (187x272.5) */}
          <TouchableOpacity 
            style={[styles.set4MasonryLarge, { width: responsiveSize(187), height: responsiveSize(272.5) }]}
            onPress={() => onItemPress?.(topLeftItem)}
          >
            <Image source={{ uri: topLeftItem.imageUrl }} style={styles.set4MasonryLargeImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(topLeftItem)}
          </TouchableOpacity>

          {/* Top Right - Rectangle (187x226.75) */}
          <TouchableOpacity 
            style={[styles.set4MasonryRectangle, { width: responsiveSize(187), height: responsiveSize(226.75) }]}
            onPress={() => onItemPress?.(topRightItem)}
          >
            <Image source={{ uri: topRightItem.imageUrl }} style={styles.set4MasonryRectangleImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(topRightItem)}
          </TouchableOpacity>
        </View>

        {/* Bottom row */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {/* Bottom Left - Rectangle (187x226.75) */}
          <TouchableOpacity 
            style={[styles.set4MasonryRectangle, { width: responsiveSize(187), height: responsiveSize(226.75) }]}
            onPress={() => onItemPress?.(bottomLeftItem)}
          >
            <Image source={{ uri: bottomLeftItem.imageUrl }} style={styles.set4MasonryRectangleImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(bottomLeftItem)}
          </TouchableOpacity>

          {/* Bottom Right - 1Big3mini layout (187x272.5) - moved higher */}
          <View 
            style={[
              styles.set4MasonryLarge, 
              { 
                width: responsiveSize(187), 
                height: responsiveSize(272.5),
                marginTop: responsiveSize(-45), // Move bottom right higher
                padding: 0,
                backgroundColor: 'transparent',
                shadowColor: 'transparent',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 0,
                shadowRadius: 0,
                elevation: 0,
              }
            ]}
          >
            {/* Top big square (187x187) */}
            <TouchableOpacity 
              style={{
                width: responsiveSize(187), 
                height: responsiveSize(187),
                borderRadius: responsiveSize(12),
                overflow: 'hidden',
                backgroundColor: activeTheme.colors.card,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 2,
                position: 'relative',
                marginBottom: responsiveSize(8),
              }}
              onPress={() => onItemPress?.(bottomRightItem)}
            >
              <Image source={{ uri: bottomRightItem.imageUrl }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
              <View style={styles.darkOverlay} />
              {renderItemOverlays(bottomRightItem)}
            </TouchableOpacity>

            {/* Bottom 3 mini squares (58.33x58.33 each) */}
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: responsiveSize(2) }}>
              <TouchableOpacity 
                style={{
                  width: responsiveSize(58.33), 
                  height: responsiveSize(58.33),
                  borderRadius: responsiveSize(8),
                  overflow: 'hidden',
                  backgroundColor: activeTheme.colors.card,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                  elevation: 1,
                  position: 'relative',
                }}
                onPress={() => onItemPress?.(bottomRightItem)}
              >
                <Image source={{ uri: bottomRightItem.imageUrl }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={{
                  width: responsiveSize(58.33), 
                  height: responsiveSize(58.33),
                  borderRadius: responsiveSize(8),
                  overflow: 'hidden',
                  backgroundColor: activeTheme.colors.card,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                  elevation: 1,
                  position: 'relative',
                }}
                onPress={() => onItemPress?.(bottomRightItem)}
              >
                <Image source={{ uri: bottomRightItem.imageUrl }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={{
                  width: responsiveSize(58.33), 
                  height: responsiveSize(58.33),
                  borderRadius: responsiveSize(8),
                  overflow: 'hidden',
                  backgroundColor: activeTheme.colors.card,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                  elevation: 1,
                  position: 'relative',
                }}
                onPress={() => onItemPress?.(bottomRightItem)}
              >
                <Image source={{ uri: bottomRightItem.imageUrl }} style={{ width: '100%', height: '100%', resizeMode: 'cover' }} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  // Set 3.01wmc layout: Top large square + bottom 3-postcard carousel
  const renderSet301wmc = (setItems: FeedItem[], setIndex: number) => {
    console.log('🎨 Rendering Set 3.01wmc layout with carousel', { setIndex, itemCount: setItems.length, designer: isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight' });
    
    // First item is always the top large square
    const topItem = setItems[0];
    
    // Remaining items for carousel (grouped in sets of 3)
    const carouselItems = setItems.slice(1);
    const carouselSets: FeedItem[][] = [];
    
    // Group carousel items into sets of 3
    for (let i = 0; i < carouselItems.length; i += 3) {
      carouselSets.push(carouselItems.slice(i, i + 3));
    }

    const renderCarouselSet = (setItems: FeedItem[], carouselIndex: number) => {
      const [leftItem, rightTopItem, rightBottomItem] = setItems;
      
      return (
        <View key={`carousel-${carouselIndex}`} style={styles.set301wmcBottomComponent}>
          {/* Left square - KEEP upvote icon */}
          <TouchableOpacity 
            style={styles.set301wmcBottomLeftContainer}
            onPress={() => onItemPress?.(leftItem)}
          >
            <Image source={{ uri: leftItem.imageUrl }} style={styles.set301wmcBottomLeftImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(leftItem)}
          </TouchableOpacity>

          {/* Right column with 2 squares - NO upvote icons */}
          <View style={styles.set301wmcBottomRightColumn}>
            {/* Right top square - NO upvote icon */}
            {rightTopItem && (
              <TouchableOpacity 
                style={styles.set301wmcBottomRightTopContainer}
                onPress={() => onItemPress?.(rightTopItem)}
              >
                <Image source={{ uri: rightTopItem.imageUrl }} style={styles.set301wmcBottomRightTopImage} />
                <View style={styles.darkOverlay} />
                {/* No upvote icon for right top item */}
              </TouchableOpacity>
            )}

            {/* Right bottom square - NO upvote icon */}
            {rightBottomItem && (
              <TouchableOpacity 
                style={styles.set301wmcBottomRightBottomContainer}
                onPress={() => onItemPress?.(rightBottomItem)}
              >
                <Image source={{ uri: rightBottomItem.imageUrl }} style={styles.set301wmcBottomRightBottomImage} />
                <View style={styles.darkOverlay} />
                {/* No upvote icon for right bottom item */}
              </TouchableOpacity>
            )}
          </View>
        </View>
      );
    };

    return (
      <View key={`set-301wmc-${setIndex}`} style={styles.set301wmcContainer}>
        {/* Top large square (382x382) - HAS upvote icon */}
        <TouchableOpacity 
          style={styles.set301wmcTopContainer}
          onPress={() => onItemPress?.(topItem)}
        >
          <Image source={{ uri: topItem.imageUrl }} style={styles.set301wmcTopImage} />
          <View style={styles.darkOverlay} />
          {renderItemOverlays(topItem)}
        </TouchableOpacity>

        {/* Bottom carousel component */}
        <ScrollView 
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.set301wmcCarouselContainer}
          contentContainerStyle={styles.set301wmcCarouselContent}
          decelerationRate="fast"
          snapToInterval={responsiveSize(208 + 16)} // Container width + margin
          snapToAlignment="start"
        >
          {carouselSets.map((setItems, carouselIndex) => (
            <View key={carouselIndex} style={styles.set301wmcCarouselItem}>
              {renderCarouselSet(setItems, carouselIndex)}
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  // Set 5.0 layout: Top squares + middle wide video + bottom squares
  const renderSet50 = (setItems: FeedItem[], setIndex: number) => {
    console.log('🎨 Rendering Set 5.0 layout', { setIndex, itemCount: setItems.length, designer: isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight' });
    
    const [topLeftItem, topRightItem, middleVideoItem, bottomLeftItem, bottomRightItem] = setItems;

    // Get screen width and apply consistent padding like other sets
    const screenWidth = Dimensions.get('window').width;
    const horizontalPadding = responsiveSize(4); // Same as other sets (not 8)
    const videoWidth = screenWidth - (horizontalPadding * 2); // Respect screen edge padding
    const videoHeight = Math.round(videoWidth * 9 / 16); // 16:9 aspect ratio

    return (
      <View key={`set-50-${setIndex}`} style={styles.set50Container}>
        {/* Top row - Two squares */}
        <View style={styles.set50TopRow}>
          <TouchableOpacity 
            style={styles.set50TopSquareContainer}
            onPress={() => onItemPress?.(topLeftItem)}
          >
            <Image source={{ uri: topLeftItem.imageUrl }} style={styles.set50SquareImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(topLeftItem)}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.set50TopSquareContainer}
            onPress={() => onItemPress?.(topRightItem)}
          >
            <Image source={{ uri: topRightItem.imageUrl }} style={styles.set50SquareImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(topRightItem)}
          </TouchableOpacity>
        </View>

        {/* Middle - Video with consistent padding as other sets */}
        <View style={{ paddingHorizontal: horizontalPadding }}>
          <TouchableOpacity 
            style={[styles.set50VideoContainer, { 
              width: videoWidth, 
              height: videoHeight,
            }]}
            onPress={() => onItemPress?.(middleVideoItem)}
          >
            <Image source={{ uri: middleVideoItem.imageUrl }} style={styles.set50VideoImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(middleVideoItem)}
          </TouchableOpacity>
        </View>

        {/* Bottom row - Two squares */}
        <View style={styles.set50BottomRow}>
          <TouchableOpacity 
            style={styles.set50BottomSquareContainer}
            onPress={() => onItemPress?.(bottomLeftItem)}
          >
            <Image source={{ uri: bottomLeftItem.imageUrl }} style={styles.set50SquareImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(bottomLeftItem)}
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.set50BottomSquareContainer}
            onPress={() => onItemPress?.(bottomRightItem)}
          >
            <Image source={{ uri: bottomRightItem.imageUrl }} style={styles.set50SquareImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(bottomRightItem)}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Collection Highlight: 1 large + 3 mini images (using actual postcards)
  const renderCollectionHighlight = (setIndex: number) => {
    console.log('🎨 Rendering Collection Highlight layout');

    // Get some actual postcards for the collection
    const collectionPosts = getAllSearchFeedItems().slice(0, 4);

    return (
      <View key={`collection-highlight-${setIndex}`} style={styles.collectionHighlightContainer}>
        {/* Large collection image */}
        <TouchableOpacity 
          style={styles.collectionLargeContainer}
          onPress={() => onItemPress?.(collectionPosts[0])}
        >
          <Image 
            source={{ uri: collectionPosts[0]?.imageUrl || 'https://images.unsplash.com/photo-1566479179817-c0e3b2e1c0b0?w=400&h=600&fit=crop' }} 
            style={styles.collectionLargeImage} 
          />
          <View style={styles.darkOverlay} />
        </TouchableOpacity>

        {/* Three mini images */}
        <View style={styles.collectionMiniRow}>
          {collectionPosts.slice(1, 4).map((post, index) => (
            <TouchableOpacity 
              key={`collection-mini-${index}`}
              style={styles.collectionMiniContainer}
              onPress={() => onItemPress?.(post)}
            >
              <Image 
                source={{ uri: post?.imageUrl || `https://images.unsplash.com/photo-${1566479179817 + index}?w=120&h=120&fit=crop` }} 
                style={styles.collectionMiniImage} 
              />
              <View style={styles.darkOverlay} />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  // Set 3w2m layout: Left vertical postcard + right top square + right bottom square
  const renderSet3w2m = (setItems: FeedItem[], setIndex: number) => {
    console.log('🎨 Rendering Set 3w2m layout', { setIndex, itemCount: setItems.length, designer: isSearchFeedItem(setItems[0]) ? setItems[0]?.username : 'spotlight' });
    
    const [leftItem, rightTopItem, rightBottomItem] = setItems;

    // Get screen width and apply consistent padding
    const screenWidth = Dimensions.get('window').width;
    const totalPadding = responsiveSize(8); // 4px padding on each side (from container padding)
    const availableWidth = screenWidth - totalPadding;
    
    // Left vertical postcard dimensions (CORRECTED: width × height)
    const leftWidth = responsiveSize(182);
    const leftHeight = responsiveSize(323.44);
    
    // Right side - make it fit the remaining space properly
    const rightWidth = availableWidth - leftWidth - responsiveSize(8); // 8px gap between left and right
    const rightHeight = leftHeight; // Same height as left postcard
    const rightTopHeight = (rightHeight - responsiveSize(8)) / 2; // Split height with 8px gap
    const rightBottomHeight = rightTopHeight; // Same height for both right items

    return (
      <View key={`set-3w2m-${setIndex}`} style={styles.set3w2mContainer}>
        {/* Left vertical postcard */}
        <TouchableOpacity 
          style={[styles.set3w2mLeftContainer, { width: leftWidth, height: leftHeight }]}
          onPress={() => onItemPress?.(leftItem)}
        >
          <Image source={{ uri: leftItem.imageUrl }} style={styles.set3w2mLeftImage} />
          <View style={styles.darkOverlay} />
        </TouchableOpacity>

        {/* Right column with two items that fit the space */}
        <View style={[styles.set3w2mRightColumn, { width: rightWidth, height: rightHeight }]}>
          {/* Right top item */}
          <TouchableOpacity 
            style={[styles.set3w2mRightSquare, { width: rightWidth, height: rightTopHeight }]}
            onPress={() => onItemPress?.(rightTopItem)}
          >
            <Image source={{ uri: rightTopItem.imageUrl }} style={styles.set3w2mRightImage} />
            <View style={styles.darkOverlay} />
          </TouchableOpacity>

          {/* Right bottom item */}
          <TouchableOpacity 
            style={[styles.set3w2mRightSquare, { width: rightWidth, height: rightBottomHeight, marginTop: responsiveSize(8) }]}
            onPress={() => onItemPress?.(rightBottomItem)}
          >
            <Image source={{ uri: rightBottomItem.imageUrl }} style={styles.set3w2mRightImage} />
            <View style={styles.darkOverlay} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // Theme Strip Highlight: Simple horizontal ScrollView with 15 postcards
  const renderThemeStripHighlight = (setIndex: number) => {
    console.log('🎨 Rendering Theme Strip Highlight with simple ScrollView');

    // Get 15 unique postcards
    const allPosts = getAllSearchFeedItems();
    const basePosts = allPosts.slice(0, Math.min(15, allPosts.length)); // Ensure we have 15 items
    
    // If we don't have enough posts, repeat them to get 15
    while (basePosts.length < 15) {
      basePosts.push(...allPosts.slice(0, Math.min(15 - basePosts.length, allPosts.length)));
    }

    const itemWidth = responsiveSize(120); // Previous larger size
    const itemHeight = responsiveSize(180); // Previous larger size

    return (
      <View key={`theme-strip-${setIndex}`} style={styles.themeStripContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.themeStripScrollContent}
          decelerationRate="fast"
        >
          {basePosts.map((item, index) => {
            const postcardNumber = (index % 15) + 1;
            
            return (
              <View key={`theme-${index}`} style={styles.themeStripItemContainer}>
                <TouchableOpacity 
                  style={[styles.themeStripItem, { width: itemWidth, height: itemHeight }]}
                  onPress={() => onItemPress?.(item)}
                >
                  <Image 
                    source={{ uri: item?.imageUrl || `https://images.unsplash.com/photo-${1566479179817 + postcardNumber}?w=120&h=180&fit=crop` }} 
                    style={styles.themeStripImage} 
                  />
                  <View style={styles.darkOverlay} />
                  {/* Debug: Show postcard number */}
                  <View style={{ 
                    position: 'absolute', 
                    top: 5, 
                    left: 5, 
                    backgroundColor: 'rgba(255,255,255,0.95)', 
                    padding: 4, 
                    borderRadius: 4,
                    minWidth: 24,
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: 'rgba(0,0,0,0.2)'
                  }}>
                    <Text style={{ 
                      color: 'black', 
                      fontSize: 11, 
                      fontWeight: 'bold' 
                    }}>
                      {postcardNumber}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  // Render two items side by side
  const renderTwoItemRow = (setItems: FeedItem[], setIndex: number) => {
    return (
      <View key={`two-items-${setIndex}`} style={styles.twoItemRow}>
        {setItems.map((item, index) => (
          <TouchableOpacity 
            key={item.id}
            style={styles.twoItemContainer}
            onPress={() => onItemPress?.(item)}
          >
            <Image source={{ uri: item.imageUrl }} style={styles.twoItemImage} />
            <View style={styles.darkOverlay} />
            {renderItemOverlays(item)}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  // Render single item
  const renderSingleItem = (item: FeedItem, setIndex: number) => {
    return (
      <TouchableOpacity 
        key={`single-item-${setIndex}`}
        style={styles.singleItemContainer}
        onPress={() => onItemPress?.(item)}
      >
        <Image source={{ uri: item.imageUrl }} style={styles.singleItemImage} />
        <View style={styles.darkOverlay} />
        {renderItemOverlays(item)}
      </TouchableOpacity>
    );
  };

  // Render item overlays (upvote, etc.)
  const renderItemOverlays = (item: FeedItem) => {
    return (
      <View style={styles.itemOverlays}>
        <View style={styles.upvoteContainer}>
          <TouchableOpacity 
            style={styles.upvoteIconOnly}
            onPress={(e) => {
              e.stopPropagation();
              console.log('❤️ Upvote item:', item.id);
              // Add upvote logic here
            }}
            activeOpacity={0.8}
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
          >
            <BareUpvoteIcon active={item.isLiked || false} size={16} />
          </TouchableOpacity>
          <Text style={styles.upvoteCount}>
            {formatSocialNumber(item.upvotes || 0)}
          </Text>
        </View>
      </View>
    );
  };

  if (loading && items.length === 0) {
    return <SearchLoadingState />;
  }

  if (hasSearchResults && items.length === 0) {
    return <NoResultsState query={searchQuery} onClearFilters={onClearFilters} />;
  }

  if (error && items.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={onRefresh}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {!hasSearchResults && (
        <SearchBar
          onSearch={onSearchChange || (() => {})}
          onFilterPress={onFilterPress}
          recentSearches={recentSearches}
          trendingSearches={trendingSearches}
          showFilterButton={true}
        />
      )}

      {items.length > 0 && (
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#8B5CF6']}
              tintColor="#8B5CF6"
            />
          }
          onScroll={handleScroll}
          scrollEventThrottle={400}
        >
          {renderFeedLayout()}

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#8B5CF6" />
            </View>
          )}

          {loadingMore && (
            <View style={styles.loadingMoreContainer}>
              <ActivityIndicator size="small" color="#8B5CF6" />
              <Text style={styles.loadingMoreText}>Loading more content...</Text>
            </View>
          )}

          {error && items.length > 0 && (
            <View style={styles.loadingMoreErrorContainer}>
              <Text style={styles.loadingMoreErrorText}>Failed to load more content</Text>
              <TouchableOpacity style={styles.retrySmallButton} onPress={() => {
                setError(null);
                setRetryCount(0);
                loadMore();
              }}>
                <Text style={styles.retrySmallButtonText}>Retry</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      )}

      {/* Sort Modal */}
      <SortModal
        visible={showSortModal}
        onClose={() => setShowSortModal(false)}
        currentSort={sortOption}
        onSelect={(option) => {
          setSortOption(option.id);
          setShowSortModal(false);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: responsiveSize(100),
  },
  newLayoutContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(20),
  },
  newLayoutText: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: activeTheme.colors.text,
    textAlign: 'center',
    marginBottom: responsiveSize(8),
  },
  newLayoutSubtext: {
    fontSize: responsiveSize(14),
    color: activeTheme.colors.subtext,
    textAlign: 'center',
  },
  loadingContainer: {
    paddingVertical: responsiveSize(20),
    alignItems: 'center',
  },
  loadingMoreContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: responsiveSize(20),
    gap: responsiveSize(8),
  },
  loadingMoreText: {
    fontSize: responsiveSize(14),
    color: activeTheme.colors.subtext,
    fontFamily: 'Inter-Medium',
  },
  // Error handling styles
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(20),
    backgroundColor: activeTheme.colors.background,
  },
  errorTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: activeTheme.colors.text,
    textAlign: 'center',
    marginBottom: responsiveSize(8),
  },
  errorMessage: {
    fontSize: responsiveSize(14),
    color: activeTheme.colors.subtext,
    textAlign: 'center',
    marginBottom: responsiveSize(20),
  },
  retryButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: responsiveSize(24),
    paddingVertical: responsiveSize(12),
    borderRadius: responsiveSize(8),
  },
  retryButtonText: {
    color: '#fff',
    fontSize: responsiveSize(14),
    fontWeight: '600',
  },
  loadingMoreErrorContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: responsiveSize(20),
    gap: responsiveSize(12),
  },
  loadingMoreErrorText: {
    fontSize: responsiveSize(14),
    color: activeTheme.colors.subtext,
    fontFamily: 'Inter-Medium',
  },
  retrySmallButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: responsiveSize(16),
    paddingVertical: responsiveSize(8),
    borderRadius: responsiveSize(6),
  },
  retrySmallButtonText: {
    color: '#fff',
    fontSize: responsiveSize(12),
    fontWeight: '600',
  },
  // Set 3.1 Layout Styles
  set31Container: {
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(4),
  },
  set31TopContainer: {
    width: '100%',
    aspectRatio: 1, // 1:1 square
    marginBottom: responsiveSize(8),
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set31TopVideoContainer: {
    width: '100%',
    height: '100%',
    aspectRatio: 1,
    overflow: 'hidden',
  },
  set31TopImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  set31BottomRow: {
    flexDirection: 'row',
    gap: responsiveSize(8),
  },
  set31BottomContainer: {
    flex: 1,
    aspectRatio: 1, // 1:1 square
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set31BottomImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  // Two Item Row Styles
  twoItemRow: {
    flexDirection: 'row',
    gap: responsiveSize(8),
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(4),
  },
  twoItemContainer: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  twoItemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  // Single Item Styles
  singleItemContainer: {
    width: '100%',
    aspectRatio: 1,
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(4),
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  singleItemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  // Item Overlays
  itemOverlays: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
    padding: responsiveSize(12),
  },
  upvoteContainer: {
    alignItems: 'center',
    // No background container
  },
  upvoteIconOnly: {
    width: responsiveSize(24),
    height: responsiveSize(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  upvoteCount: {
    color: '#fff',
    fontSize: responsiveSize(12),
    fontWeight: '600',
    marginTop: responsiveSize(4), // Below the icon, not beside it
  },
  // Video control styles for Set 3.1 and all video postcards
  videoPlayIcon: {
    position: 'absolute',
    top: responsiveSize(16), // Top-right corner
    right: responsiveSize(16), // Top-right corner
    width: responsiveSize(24), // Smaller container for 16px icon
    height: responsiveSize(24), // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
  videoMuteIcon: {
    position: 'absolute',
    top: responsiveSize(16), // Top-left corner
    left: responsiveSize(16), // Top-left corner
    width: responsiveSize(24), // Smaller container for 16px icon
    height: responsiveSize(24), // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
  videoExpandIcon: {
    position: 'absolute',
    top: responsiveSize(48), // Below play icon (16 + 24 + 8 spacing)
    right: responsiveSize(16), // Same right alignment as play icon
    width: responsiveSize(24), // Smaller container for 16px icon
    height: responsiveSize(24), // Smaller container for 16px icon
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11, // Above other elements
    // No background - clean like upvote icons
  },
  darkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  
  // Set 4 Layout Styles (2x2 grid with alternating large/square)
  set4Container: {
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(4),
  },
  set4TopRow: {
    flexDirection: 'row',
    gap: responsiveSize(8),
    marginBottom: responsiveSize(8),
  },
  set4BottomRow: {
    flexDirection: 'row',
    gap: responsiveSize(8),
  },
  set4LargeContainer: {
    width: responsiveSize(182),
    height: responsiveSize(272.5), // 182 × 272.5 (3:4 ratio approximately)
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set4SquareContainer: {
    width: responsiveSize(182),
    height: responsiveSize(182), // 182 × 182 (1:1 square)
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set4LargeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  set4SquareImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  
  // Set 4 Masonry Grid Styles
  set4MasonryContainer: {
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(4),
  },
  set4MasonryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveSize(8),
  },
  set4MasonryLarge: {
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set4MasonryRectangle: {
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set4MasonryLargeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  set4MasonryRectangleImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  
  // Set 4 Bottom Right 1Big3mini Layout Styles
  set4BottomRightBigSquare: {
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
    marginBottom: responsiveSize(8),
  },
  set4BottomRightBigImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  set4BottomRightMiniRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: responsiveSize(2),
  },
  set4BottomRightMiniSquare: {
    borderRadius: responsiveSize(8),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
    position: 'relative',
  },
  set4BottomRightMiniImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  
  // Set 3.01wmc Layout Styles (Top large square + bottom 3-postcard component)
  set301wmcContainer: {
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(4), // Restore previous padding
  },
  set301wmcTopContainer: {
    width: responsiveSize(382),
    height: responsiveSize(382), // 382 × 382 (1:1 large square)
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
    marginBottom: responsiveSize(8), // Top gap changed to 8px
    alignSelf: 'center',
  },
  set301wmcTopImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  set301wmcBottomComponent: {
    height: responsiveSize(141), // Updated height to 141px
    flexDirection: 'row',
    gap: responsiveSize(1), // Horizontal gap reduced to 1px
    width: responsiveSize(208), // Container width: 141 + 1 + 66 = 208px
    alignSelf: 'center',
  },
  set301wmcBottomLeftContainer: {
    width: responsiveSize(141), // Changed from 188 to 141 (1:1 square)
    height: responsiveSize(141), // Full container height
    borderTopLeftRadius: responsiveSize(12), // Only top left corner rounded
    borderTopRightRadius: 0,
    borderBottomLeftRadius: responsiveSize(12), // Only bottom left corner rounded
    borderBottomRightRadius: 0,
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set301wmcBottomLeftImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  set301wmcBottomRightColumn: {
    width: responsiveSize(66), // Right column width (square size)
    gap: responsiveSize(1), // Vertical gap reduced to 1px
  },
  set301wmcBottomRightTopContainer: {
    width: responsiveSize(66), // Perfect square
    height: responsiveSize(70), // Adjusted: (141 - 1) / 2 = 70px
    borderTopRightRadius: responsiveSize(12), // Only top right corner rounded
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set301wmcBottomRightTopImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  set301wmcBottomRightBottomContainer: {
    width: responsiveSize(66), // Perfect square
    height: responsiveSize(70), // Adjusted: (141 - 1) / 2 = 70px
    borderTopRightRadius: 0,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: responsiveSize(12), // Only bottom right corner rounded
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set301wmcBottomRightBottomImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  
  // Set 3.01wmc Carousel Styles
  set301wmcCarouselContainer: {
    flexGrow: 0,
    height: responsiveSize(141),
  },
  set301wmcCarouselContent: {
    paddingHorizontal: responsiveSize(4),
  },
  set301wmcCarouselItem: {
    marginRight: responsiveSize(16),
  },
  
    // Set 5.0 Layout Styles (Top squares + middle wide video + bottom squares)
    set50Container: {
      marginBottom: responsiveSize(16),
      paddingHorizontal: 0, // No padding on container, handled individually
    },
  set50TopRow: {
    flexDirection: 'row',
    gap: responsiveSize(8),
    marginBottom: responsiveSize(8),
    paddingHorizontal: responsiveSize(4),
  },
  set50BottomRow: {
    flexDirection: 'row',
    gap: responsiveSize(8),
    marginTop: responsiveSize(8),
    paddingHorizontal: responsiveSize(4),
  },
  set50TopSquareContainer: {
    flex: 1,
    aspectRatio: 1, // Perfect square
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set50BottomSquareContainer: {
    flex: 1,
    aspectRatio: 1, // Perfect square
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  set50VideoContainer: {
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
    borderRadius: responsiveSize(12), // Add border radius for consistency
    overflow: 'hidden',
  },
  set50SquareImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  set50VideoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  
  // Collection Highlight Styles
  collectionHighlightContainer: {
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(4),
  },
  collectionLargeContainer: {
    width: responsiveSize(382),
    height: responsiveSize(182), // Fixed to proper aspect ratio
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
    marginBottom: responsiveSize(8),
    alignSelf: 'center',
  },
  collectionLargeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  collectionMiniRow: {
    flexDirection: 'row',
    gap: responsiveSize(8),
    justifyContent: 'center',
  },
  collectionMiniContainer: {
    width: responsiveSize(120),
    height: responsiveSize(120),
    borderRadius: responsiveSize(8),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.card,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  collectionMiniImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },

    // Theme Strip Highlight Styles (ScrollView)
    themeStripContainer: {
      marginBottom: responsiveSize(16),
      height: responsiveSize(180), // Updated for larger size
    },
    themeStripScrollContent: {
      paddingHorizontal: responsiveSize(8),
    },
    themeStripItemContainer: {
      marginRight: responsiveSize(8), // Spacing between items
    },
    themeStripItem: {
      borderRadius: responsiveSize(8),
      overflow: 'hidden',
      position: 'relative',
      // Width and height now set dynamically in the component
    },
    themeStripImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },

    // Set 3w2m Layout Styles
    set3w2mContainer: {
      flexDirection: 'row',
      marginBottom: responsiveSize(16),
      paddingHorizontal: responsiveSize(4), // Match other layouts
      gap: responsiveSize(8),
      height: responsiveSize(323.44), // Match the left postcard height
    },
    set3w2mLeftContainer: {
      borderRadius: responsiveSize(12), // Match other layouts
      overflow: 'hidden',
      position: 'relative',
      backgroundColor: activeTheme.colors.card,
      shadowColor: '#000', // Add missing shadow
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    set3w2mLeftImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
    set3w2mRightColumn: {
      justifyContent: 'space-between',
    },
    set3w2mRightSquare: {
      borderRadius: responsiveSize(12), // Match other layouts
      overflow: 'hidden',
      position: 'relative',
      backgroundColor: activeTheme.colors.card,
      shadowColor: '#000', // Add missing shadow
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    set3w2mRightImage: {
      width: '100%',
      height: '100%',
      resizeMode: 'cover',
    },
});