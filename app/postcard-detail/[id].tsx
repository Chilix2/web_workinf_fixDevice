import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  SafeAreaView,
  Share,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Heart, MessageCircle, Share2, Bookmark, Volume2, VolumeX, Maximize2 } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { runOnJS } from 'react-native-reanimated';
import { ActionButton, UpvoteIcon, DownvoteIcon, CommentIcon, ShareIcon, BareUpvoteIcon, PlaybackSpeedBold } from '../../components/ui/ActionIcons';
import UserAvatar from '../../components/ui/UserAvatar';
import VerificationBadge from '../../components/ui/VerificationBadge';
import VideoPostContainer from '../../components/ui/VideoPostContainer';
import VideoThumbnailDisplay from '../../components/ui/VideoThumbnailDisplay';
import PexelsVideoPost from '../../components/ui/PexelsVideoPost';
import { AvatarSize } from '../../utils/avatarUtils';
import { activeTheme } from '../../constants/themes';
import { responsiveSize } from '../../utils/screenUtils';
import { formatSocialNumber } from '../../utils/formatters';
import { getAllSearchFeedItems, findPostcardSet, getCreatorSetInfo, getAllDesignerItems } from '../../constants/mockSearchData';
import { generateDesignerSpotlightFeed } from '../../utils/designerSpotlightGenerator';
import { getUserById } from '../../constants/mockData';
import { useUIStore } from '../../store/ui';
import CommentBottomSheet from '../../components/ui/CommentBottomSheet';
import ShareActionSheet from '../../components/ui/ShareActionSheet';
import ShareBottomSheet from '../../components/ui/ShareBottomSheet';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// Calculate postcard dimensions based on search feed format but adapted to screen width
const SEARCH_SIDE_PADDING = responsiveSize(4); // Same as search feed
const AVAILABLE_WIDTH = screenWidth - (SEARCH_SIDE_PADDING * 2); // Screen width minus side padding
const POSTCARD_WIDTH = AVAILABLE_WIDTH; // Use full available width like search feed

const RELATED_ITEM_WIDTH = responsiveSize(182); // Fixed 182px width for related postcards
const RELATED_CONTAINER_WIDTH = responsiveSize(190); // Total container width (182px + 4px padding each side)
const RELATED_ITEM_GAP = responsiveSize(5); // 5px gap between postcards (10px total with padding)

export default function PostcardDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { openOverlay } = useUIStore();
  const [item, setItem] = useState<any>(null);
  const [relatedItems, setRelatedItems] = useState<any[]>([]);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [allSearchItems, setAllSearchItems] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [creatorSetItemsCount, setCreatorSetItemsCount] = useState<number>(0);
  const [currentCreatorName, setCurrentCreatorName] = useState<string>('');
  
  // Video playback state - same as search feed
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);
  const [isVideoMuted, setIsVideoMuted] = useState(true);

  // Navigation functions
  const navigateToNextItem = () => {
    if (currentIndex >= 0 && currentIndex < allSearchItems.length - 1) {
      const nextItem = allSearchItems[currentIndex + 1];
      console.log('➡️ Navigating to next item:', nextItem.title);
      router.push(`/postcard-detail/${nextItem.id}`);
    } else {
      console.log('➡️ No next item available');
    }
  };

  const navigateToPreviousItem = () => {
    if (currentIndex > 0) {
      const prevItem = allSearchItems[currentIndex - 1];
      console.log('⬅️ Navigating to previous item:', prevItem.title);
      router.push(`/postcard-detail/${prevItem.id}`);
    } else {
      console.log('⬅️ No previous item available');
    }
  };

  // Swipe gesture handlers - Android compatible with worklet
  const swipeGesture = Gesture.Pan()
    .onEnd((event) => {
      'worklet';
      const { translationX, velocityX } = event;
      const swipeThreshold = 100; // Minimum distance for swipe
      const velocityThreshold = 500; // Minimum velocity for swipe

      // Right swipe (shows next item)
      if (translationX > swipeThreshold || velocityX > velocityThreshold) {
        runOnJS(navigateToNextItem)();
      }
      // Left swipe (shows previous item)  
      else if (translationX < -swipeThreshold || velocityX < -velocityThreshold) {
        runOnJS(navigateToPreviousItem)();
      }
    });

  // Video control handlers - same as search feed
  const handleMuteToggle = useCallback(() => {
    setIsVideoMuted(!isVideoMuted);
  }, [isVideoMuted]);

  const handleExpandVideo = useCallback((item: any) => {
    console.log('🎬 Expanding video to fullscreen:', item.id);
    router.push(`/video-fullscreen/${item.id}`);
  }, [router]);

  useEffect(() => {
    console.log('🔍 PostcardDetailScreen mounted with ID:', id);
    if (id) {
      // Find the item from search feed or spotlight feed
      const searchItems = getAllSearchFeedItems();
      const spotlightItems = generateDesignerSpotlightFeed(50);
      const allItems = [...searchItems, ...spotlightItems];
      
      console.log('📦 Total items available:', allItems.length);
      setAllSearchItems(allItems); // Store all items for navigation
      
      // Try exact match first
      let foundItem = allItems.find(item => item.id === id);
      let foundIndex = allItems.findIndex(item => item.id === id);
      console.log('🎯 Found item (exact):', foundItem ? 'YES' : 'NO', foundItem?.title);
      
      // If not found, try partial match (sometimes IDs might have slight variations)
      if (!foundItem) {
        foundItem = allItems.find(item => 
          item.id.includes(id) || id.includes(item.id)
        );
        foundIndex = allItems.findIndex(item => 
          item.id.includes(id) || id.includes(item.id)
        );
        console.log('🎯 Found item (partial):', foundItem ? 'YES' : 'NO', foundItem?.title);
      }
      
      // If still not found, try matching by timestamp
      if (!foundItem) {
        const idParts = id.split('_');
        if (idParts.length > 1) {
          const timestamp = idParts[1];
          foundItem = allItems.find(item => item.id.includes(timestamp));
          foundIndex = allItems.findIndex(item => item.id.includes(timestamp));
          console.log('🎯 Found item (timestamp):', foundItem ? 'YES' : 'NO', foundItem?.title);
        }
      }
      
      if (foundItem) {
        setItem(foundItem);
        setCurrentIndex(foundIndex); // Store the current index for navigation
        setCurrentCreatorName(foundItem.username); // Store creator name
        setIsLiked(foundItem.isLiked || false);
        setIsDisliked(foundItem.isDisliked || false);
        setIsSaved(foundItem.isSaved || false);
        
        // Set video as active if it's a video item
        const isVideo = foundItem.mediaType === 'video' || foundItem.pexelsVideoId || (foundItem.media_types && foundItem.media_types.includes('video'));
        if (isVideo) {
          setActiveVideoId(foundItem.id);
          console.log('🎥 Setting video as active:', foundItem.id);
        }
        
        // Find the creator set that contains this item
        // Get current set info (for context, but we'll get ALL designer items)
        const currentSet = findPostcardSet(foundItem.id, allItems);
        
        // Get ALL items from the same designer (not just from the same set)
        const allDesignerItemsInfo = getAllDesignerItems(foundItem.id);
        
        let creatorSetItems: any[] = [];
        let otherDesignersItems: any[] = [];
        
        if (allDesignerItemsInfo) {
          // Use ALL designer items (from all sets) instead of just current set
          creatorSetItems = allDesignerItemsInfo.items;
          setCreatorSetItemsCount(creatorSetItems.length);
          setCurrentCreatorName(allDesignerItemsInfo.designerName);
          console.log(`🎯 Found ALL items for designer ${allDesignerItemsInfo.designerName}: ${creatorSetItems.length} total items across all sets`);
          console.log(`📋 Designer items:`, creatorSetItems.map(item => `${item.id}: ${item.title || item.caption}`));
          
          // Get items from OTHER designers only (exclude current designer's items)
          otherDesignersItems = allItems
            .filter(relatedItem => {
              const relatedDesignerId = relatedItem.user_id || relatedItem.username;
              const currentDesignerId = allDesignerItemsInfo.designerId;
              return relatedItem.id !== foundItem.id && // Not the current item
                relatedDesignerId !== currentDesignerId && // Not from same designer
                relatedItem.user_type === 'designer' // Only designers
            })
            .slice(0, 20 - creatorSetItems.length); // Fill remaining slots
        } else {
          // Fallback: if no designer items found, get items from other designers only
          setCreatorSetItemsCount(0);
          setCurrentCreatorName(foundItem.username || 'Unknown');
          console.log(`⚠️ No designer items found for ${foundItem.username}, using fallback`);
          otherDesignersItems = allItems
            .filter(relatedItem => 
              relatedItem.id !== foundItem.id && // Not the current item
              relatedItem.username !== foundItem.username && // Not from same designer
              relatedItem.user_type === 'designer' // Only designers
            )
            .slice(0, 20);
        }
        
        // Combine creator set items first, then other designers' items
        const related = [...creatorSetItems, ...otherDesignersItems];
        setRelatedItems(related);
        
        console.log('✅ Item loaded successfully:', foundItem.title);
        console.log(`📦 Creator set items: ${creatorSetItems.length}, Other designers' items: ${otherDesignersItems.length}`);
      } else {
        console.log('❌ Item not found with ID:', id);
        console.log('🔍 Sample available IDs:', allItems.slice(0, 5).map(item => item.id));
        
        // Fallback: use the first available item for testing
        if (allItems.length > 0) {
          console.log('🔄 Using fallback item for testing');
          const fallbackItem = allItems[0];
          setItem(fallbackItem);
          setIsLiked(fallbackItem.isLiked || false);
          setIsDisliked(fallbackItem.isDisliked || false);
          setIsSaved(fallbackItem.isSaved || false);
          setRelatedItems(allItems.slice(1, 21));
        }
      }
    }
  }, [id]);

  if (!item) {
    console.log('⏳ Showing loading state for ID:', id);
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading postcard details...</Text>
          <Text style={styles.debugText}>ID: {id}</Text>
        </View>
      </SafeAreaView>
    );
  }

  console.log('🎨 Rendering postcard detail for:', item.title);

  // Calculate aspect ratio for the main postcard based on its original format
  let originalAspectRatio: number;
  
  // Check if this item comes from search feed (has setId or is from mockSearchData)
  const isFromSearchFeed = item.setId || item.user_id || item.media_urls || item.media_types;
  
  if (isFromSearchFeed) {
    // All search feed postcards use 1:1 aspect ratio (like Set 3.1 layout)
    // This includes both videos and images in the Pinterest-style grid
    originalAspectRatio = 1; // 1:1 square for all search feed items
    console.log(`📐 Using search feed aspect ratio (1:1):`, originalAspectRatio);
  } else if (item.type) {
    // Import the aspect ratio function for designer spotlight items
    const { getSpotlightAspectRatio } = require('../../utils/designerSpotlightGenerator');
    originalAspectRatio = getSpotlightAspectRatio(item.type);
    console.log(`📐 Using spotlight aspect ratio for ${item.type}:`, originalAspectRatio);
  } else if (item.aspectRatio) {
    // Use provided aspect ratio
    originalAspectRatio = item.aspectRatio;
    console.log(`📐 Using provided aspect ratio:`, originalAspectRatio);
  } else {
    // Default aspect ratio for regular posts (3:4 ratio - common for fashion posts)
    originalAspectRatio = 3 / 4; // 0.75
    console.log(`📐 Using default aspect ratio:`, originalAspectRatio);
  }
  
  // Calculate postcard height to maintain original aspect ratio
  const postcardHeight = POSTCARD_WIDTH / originalAspectRatio;
  
  console.log(`📏 Postcard dimensions: ${POSTCARD_WIDTH}x${postcardHeight} (aspect ratio: ${originalAspectRatio.toFixed(3)})`);
  console.log(`📱 Screen width: ${screenWidth}, Available width: ${AVAILABLE_WIDTH}`);

  // Get user/designer info - Use user_id (production field) or userId (legacy field)
  const getOrCreateUser = (item: any) => {
    // Safety check - ensure we have basic item data
    if (!item) {
      console.error('❌ No item data provided to getOrCreateUser');
      return getUserById('user1'); // Return current user as fallback
    }

    // Use user_id (production field) first, fallback to userId (legacy)
    const userIdToFind = item.user_id || item.userId;
    const username = item.username || 'unknown_user';
    
    console.log(`🔍 Looking for user: ${userIdToFind} (username: ${username})`);
    
    // Try to find existing user first
    let user = getUserById(userIdToFind);
    
    // Check if we got a fallback user
    const isFallbackUser = user.username === 'Unknown User' || (user.id === 'user1' && userIdToFind !== 'user1');
    
    // If fallback user was returned (meaning user not found), create from postcard data
    if (isFallbackUser) {
      console.log(`⚠️ User not found, creating from postcard data for: ${username}`);
      
      // Safe username processing with null checks
      const safeUsername = username || 'unknown_user';
      const avatarSeed = Math.abs(safeUsername.split('').reduce((a, b) => a + b.charCodeAt(0), 0));
      
      user = {
        id: userIdToFind || 'fallback_user',
        username: safeUsername,
        avatar: `https://images.unsplash.com/photo-${1500000000 + avatarSeed}?w=150&h=150&fit=crop&crop=face`,
        name: safeUsername.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        bio: item.user_type === 'designer' || item.isDesigner 
          ? `Professional Designer • ${item.style_category || item.category || 'Fashion'} specialist • Creating unique fashion pieces ✨`
          : `Fashion enthusiast • Style lover • Sharing my ${item.style || 'fashion'} journey 💫`,
        quote: item.user_type === 'designer' || item.isDesigner 
          ? 'Creating tomorrow\'s fashion today ✨' 
          : 'Style is my passion 💫',
        followerCount: (item.user_type === 'designer' || item.isDesigner) ? 25000 + (item.likes_count || item.upvotes || 0) : 5000 + (item.likes_count || item.upvotes || 0) * 0.5,
        followingCount: (item.user_type === 'designer' || item.isDesigner) ? 500 : 300,
        postCount: (item.user_type === 'designer' || item.isDesigner) ? 150 : 50,
        dcPoints: (item.user_type === 'designer' || item.isDesigner) ? 12000 + (item.superVotes || 0) * 100 : 3000 + (item.superVotes || 0) * 50,
        isDesigner: item.user_type === 'designer' || item.isDesigner,
        impressions: (item.user_type === 'designer' || item.isDesigner) ? 125000 + (item.likes_count || item.upvotes || 0) * 10 : 25000 + (item.likes_count || item.upvotes || 0) * 5,
        isAd: false,
        isCurrentUser: false,
        dresscode: item.style || 'Casual',
      };
    } else {
      console.log(`✅ Found user: ${user.username} (${user.name})`);
    }
    
    return user;
  };

  const user = getOrCreateUser(item);

  // Don't render if we don't have valid item data
  if (!item || !item.imageUrl) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  const handleUpvote = async (postId: string) => {
    console.log('👍 Upvote button pressed');
    try {
      // Update local state optimistically (same as home feed)
      const newLikedState = !isLiked;
      setIsLiked(newLikedState);
      
      // If liking, remove dislike (mutual exclusivity)
      if (newLikedState && isDisliked) {
        setIsDisliked(false);
      }
      
      setItem(prevItem => ({
        ...prevItem,
        isLiked: newLikedState,
        upvotes: newLikedState ? (prevItem.upvotes || 0) + 1 : Math.max(0, (prevItem.upvotes || 0) - 1),
        isDisliked: false // Remove dislike when liking
      }));
    } catch (error) {
      console.error('Failed to like post:', error);
    }
  };

  const handleDownvote = async (postId: string) => {
    console.log('👎 Downvote button pressed');
    try {
      // Update local state optimistically (same as home feed)
      const newDislikedState = !isDisliked;
      setIsDisliked(newDislikedState);
      
      // If disliking, remove like (mutual exclusivity)
      if (newDislikedState && isLiked) {
        setIsLiked(false);
      }
      
      setItem(prevItem => ({
        ...prevItem,
        isDisliked: newDislikedState,
        downvotes: newDislikedState ? (prevItem.downvotes || 0) + 1 : Math.max(0, (prevItem.downvotes || 0) - 1),
        isLiked: false // Remove like when disliking
      }));
    } catch (error) {
      console.error('Failed to dislike post:', error);
    }
  };

  const handleCommentBottomSheet = (postId: string) => {
    console.log('💬 Comment button pressed - opening comment modal');
    openOverlay('comments', postId);
  };

  const handleShare = (postId: string) => {
    console.log('📤 Share button pressed - opening share modal (same as home feed)');
    
    // Create a temporary Post object compatible with ShareBottomSheet
    // We'll store this in a way the ShareBottomSheet can access it
    const compatiblePost = {
      id: item.id,
      userId: item.userId || user.id,
      username: item.username || user.name,
      avatar: user.avatar || user.profilePicture || '',
      imageUrl: item.imageUrl,
      caption: item.title || 'Amazing design!',
      upvotes: item.upvotes || item.likes || 0,
      downvotes: item.downvotes || 0,
      commentCount: item.commentCount || 0,
      shares: item.shares || 0,
      createdAt: new Date().toISOString(),
      isMustHave: false,
      isStory: false,
      isLiked: item.isLiked || false,
      isDisliked: item.isDisliked || false,
      mediaType: item.mediaType || 'image'
    };
    
    console.log('📤 Created compatible post for ShareBottomSheet:', compatiblePost);
    
    // Store the compatible post temporarily (we'll need to modify ShareBottomSheet to use this)
    // For now, let's use the same approach as home feed
    openOverlay('share', postId);
  };

  const handleRelatedItemPress = (relatedItem: any) => {
    // Infinity routing - navigate to the related item's detail view
    console.log('🔄 Infinity routing to postcard:', relatedItem.id);
    router.push(`/postcard-detail/${relatedItem.id}`);
  };

  const handleHeadlinePress = (headline: string) => {
    // Navigate to tag/category feed showing matching postcards
    console.log('🏷️ Opening feed for headline:', headline);
    router.push(`/(tabs)/search?category=${encodeURIComponent(headline)}`);
  };

  const handleCreatorPress = (creator: any) => {
    // Navigate to creator profile
    console.log('👤 Opening creator profile:', creator.id);
    if (creator.isDesigner) {
      router.push(`/(creator)/designer/${creator.id}`);
    } else {
      router.push(`/(creator)/user/${creator.id}`);
    }
  };

  const renderRelatedItem = (relatedItem: any, index: number, isLeft: boolean, preCalculatedHeight?: number) => {
    // Use pre-calculated height if provided, otherwise calculate dynamically
    let itemHeight: number;
    
    if (preCalculatedHeight) {
      itemHeight = preCalculatedHeight;
    } else if (relatedItem.type) {
      // Handle specific postcard types with defined dimensions (same as search feed)
      switch (relatedItem.type) {
        case 'ImagePost183x228':
          itemHeight = responsiveSize(227); // Scaled: 182 * (228/183) = 227
          break;
        case 'ImagePost183x171':
          itemHeight = responsiveSize(170); // Scaled: 182 * (171/183) = 170
          break;
        case 'ImagePost183x213':
          itemHeight = responsiveSize(212); // Scaled: 182 * (213/183) = 212
          break;
        default:
          // Use aspect ratio for other types
          const aspectRatio = relatedItem.aspectRatio || 0.75; // Default 3:4 ratio
          itemHeight = RELATED_ITEM_WIDTH / aspectRatio;
          break;
      }
    } else {
      // Generate varied heights for Pinterest-style layout when no type is specified
      const baseHeight = responsiveSize(200);
      const heightVariations = [
        baseHeight * 0.7,  // 140px - Short
        baseHeight * 0.85, // 170px - Medium-short
        baseHeight,        // 200px - Base
        baseHeight * 1.15, // 230px - Medium-tall
        baseHeight * 1.3,  // 260px - Tall
        baseHeight * 1.45, // 290px - Very tall
        baseHeight * 0.6,  // 120px - Very short
        baseHeight * 1.6,  // 320px - Extra tall
      ];
      itemHeight = heightVariations[index % heightVariations.length];
    }

    return (
      <View
        key={`${relatedItem.id}-${index}`}
        style={styles.relatedItemContainer}
      >
        <TouchableOpacity
          style={[
            styles.relatedItem,
            {
              width: RELATED_ITEM_WIDTH,
              height: itemHeight,
            }
          ]}
          onPress={() => handleRelatedItemPress(relatedItem)}
        >
          {/* Check if it's a video item - use static thumbnail for thumbnails */}
          {relatedItem.mediaType === 'video' || relatedItem.pexelsVideoId ? (
            <VideoThumbnailDisplay
              videoId={relatedItem.pexelsVideoId || 6118045}
              containerStyle={styles.relatedItemImage}
              showPlayIcon={true}
            />
          ) : (
            <Image source={{ uri: relatedItem.imageUrl }} style={styles.relatedItemImage} />
          )}
          
          {/* Dark overlay for consistency */}
          <View style={styles.relatedItemDarkOverlay} />
          
          {/* Upvote overlay */}
          <View style={styles.relatedItemOverlay}>
            <View style={styles.relatedItemUpvote}>
              <BareUpvoteIcon active={relatedItem.isLiked} size={16} />
              <Text style={styles.relatedItemUpvoteCount}>
                {formatSocialNumber(relatedItem.likes || relatedItem.upvotes || 0)}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  const renderPinterestGrid = (items: any[], startIndex: number = 0) => {
    const leftColumnItems: any[] = [];
    const rightColumnItems: any[] = [];
    let leftColumnHeight = 0;
    let rightColumnHeight = 0;

    // Distribute items to columns based on height balancing (true Pinterest masonry)
    items.forEach((item, index) => {
      const globalIndex = startIndex + index;
      
      // Calculate item height (same logic as renderRelatedItem)
      let itemHeight: number;
      if (item.type) {
        switch (item.type) {
          case 'ImagePost183x228':
            itemHeight = responsiveSize(227);
            break;
          case 'ImagePost183x171':
            itemHeight = responsiveSize(170);
            break;
          case 'ImagePost183x213':
            itemHeight = responsiveSize(212);
            break;
          default:
            const aspectRatio = item.aspectRatio || 0.75;
            itemHeight = RELATED_ITEM_WIDTH / aspectRatio;
            break;
        }
      } else {
        // Generate varied heights for Pinterest-style layout with more variations
        const baseHeight = responsiveSize(200);
        const heightVariations = [
          baseHeight * 0.7,  // 140px - Short
          baseHeight * 0.85, // 170px - Medium-short
          baseHeight,        // 200px - Base
          baseHeight * 1.15, // 230px - Medium-tall
          baseHeight * 1.3,  // 260px - Tall
          baseHeight * 1.45, // 290px - Very tall
          baseHeight * 0.6,  // 120px - Very short
          baseHeight * 1.6,  // 320px - Extra tall
        ];
        itemHeight = heightVariations[globalIndex % heightVariations.length];
      }
      
      // Add margin bottom to height calculation
      const totalItemHeight = itemHeight + responsiveSize(8);
      
      // Place item in shorter column (true Pinterest masonry logic)
      if (leftColumnHeight <= rightColumnHeight) {
        leftColumnItems.push({ item, index: globalIndex, height: itemHeight });
        leftColumnHeight += totalItemHeight;
      } else {
        rightColumnItems.push({ item, index: globalIndex, height: itemHeight });
        rightColumnHeight += totalItemHeight;
      }
    });

    return (
      <View style={styles.relatedItemsGrid}>
        <View style={styles.relatedColumn}>
          {leftColumnItems.map((columnItem, idx) => 
            renderRelatedItem(columnItem.item, columnItem.index, true, columnItem.height)
          )}
        </View>
        <View style={styles.relatedColumn}>
          {rightColumnItems.map((columnItem, idx) => 
            renderRelatedItem(columnItem.item, columnItem.index, false, columnItem.height)
          )}
        </View>
      </View>
    );
  };

  return (
    <GestureDetector gesture={swipeGesture}>
    <View style={styles.container}>
      <StatusBar style="light" />

      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Main Postcard */}
        <View style={styles.postcardContainer}>
          <View style={[styles.postcard, { width: POSTCARD_WIDTH, height: postcardHeight }]}>
            {/* Check if it's a video item - same logic as search feed */}
            {item.mediaType === 'video' || item.pexelsVideoId || (item.media_types && item.media_types.includes('video')) ? (
              <>
                <PexelsVideoPost
                  videoId={item.pexelsVideoId || 6118045}
                  isActive={activeVideoId === item.id}
                  viewState="fullscreen"
                  style={styles.postcardVideoContainer}
                />
                
                {/* Video Controls Overlay - same as search feed */}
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
                  onPress={() => handleExpandVideo(item)}
                  activeOpacity={0.8}
                >
                  <Maximize2 size={responsiveSize(16)} color="#fff" />
                </TouchableOpacity>
              </>
            ) : (
              <Image 
                source={{ uri: item.imageUrl }} 
                style={styles.postcardImage}
                resizeMode="cover"
              />
            )}
            
            {/* Dark overlay for white background detection - same as search feed */}
            <View style={styles.darkOverlay} />
            
            {/* Back button inside postcard - top left corner */}
            <View style={styles.postcardBackButtonContainer}>
              <View style={styles.postcardBackButtonBlur}>
                <TouchableOpacity 
                  style={styles.postcardBackButton}
                  onPress={() => {
                    console.log('🔙 Back button pressed - implementing reverse routing logic');
                    try {
                      // Always try to go back first (reverse routing)
                      if (router.canGoBack()) {
                        console.log('✅ Going back to previous page in navigation stack');
                        router.back();
                      } else {
                        // Fallback: if no navigation stack, go to search tab
                        console.log('🔄 No navigation stack, fallback to search tab');
                        router.push('/(tabs)/search');
                      }
                    } catch (error) {
                      console.error('❌ Navigation failed:', error);
                      // Ultimate fallback
                      router.replace('/(tabs)/search');
                    }
                  }}
                  onPressIn={() => console.log('👇 Back button press in')}
                  onPressOut={() => console.log('👆 Back button press out')}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  activeOpacity={0.7}
                >
                  <ArrowLeft size={24} color="white" />
                </TouchableOpacity>
              </View>
            </View>
            
            {/* Action buttons overlay on postcard - View 2 engagement bar (same as home feed) */}
            <View style={styles.postcardActions}>
              <ActionButton 
                icon={<UpvoteIcon active={isLiked} />}
                count={Math.max(0, item.upvotes || 0)}
                onPress={(e) => {
                  e?.stopPropagation?.();
                  handleUpvote(item.id);
                }}
                active={isLiked}
              />

              <ActionButton 
                icon={<DownvoteIcon active={isDisliked} />}
                count={Math.max(0, item.downvotes || 0)}
                onPress={(e) => {
                  e?.stopPropagation?.();
                  handleDownvote(item.id);
                }}
                active={isDisliked}
              />

              <ActionButton 
                icon={<CommentIcon />}
                count={Math.max(0, item.commentCount || 0)}
                onPress={(e) => {
                  e?.stopPropagation?.();
                  handleCommentBottomSheet(item.id);
                }}
              />

              <ActionButton 
                icon={<ShareIcon />}
                count={Math.max(0, item.shares || 0)}
                onPress={(e) => {
                  e?.stopPropagation?.();
                  handleShare(item.id);
                }}
              />
            </View>
          </View>

          {/* Designer Avatar + Name Overlay Component */}
          <View style={styles.designerOverlayComponent}>
            {/* Designer Avatar - absolutely positioned to overlay postcard */}
            <View style={styles.designerAvatarContainer}>
              <UserAvatar
                user={user}
                size={72} // Reduced from 80 so ring becomes 80x80 (72 + 8px padding)
                showUsername={false}
                showStoryRing={true}
                storyStatus={user.isDesigner ? 'unseen' : 'none'} // Show active ring for designers
                onPress={() => {
                  console.log('🎯 Designer avatar pressed - navigating to stories/collections');
                  handleCreatorPress(user);
                }}
              />
            </View>

            {/* Designer Name + Verification Badge - in normal flow to reserve space */}
            <View style={styles.designerNameContainer}>
              <Text style={styles.designerName}>{user.name}</Text>
              {user.isDesigner && (
                <VerificationBadge fontSize={responsiveSize(16)} />
              )}
            </View>
          </View>
        </View>

        {/* Creator Set Items - Show other items from the same creator set */}
        {creatorSetItemsCount > 0 && (
          <View style={styles.creatorSetSection}>
            {/* Section Title */}
            <Text style={styles.creatorSetTitle}>
              More from {currentCreatorName.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.creatorSetCarousel}
              style={styles.creatorSetScrollView}
            >
              {relatedItems.slice(0, creatorSetItemsCount).map((setItem, index) => (
                <TouchableOpacity
                  key={setItem.id}
                  style={styles.creatorSetItem}
                  onPress={() => {
                    console.log('🎯 Navigating to creator set item:', setItem.id);
                    router.push(`/postcard-detail/${setItem.id}`);
                  }}
                >
                  {/* Check if it's a video item - use static thumbnail for thumbnails */}
                  {setItem.mediaType === 'video' || setItem.pexelsVideoId ? (
                    <VideoThumbnailDisplay
                      videoId={setItem.pexelsVideoId || 6118045}
                      containerStyle={styles.creatorSetImage}
                      showPlayIcon={true}
                    />
                  ) : (
                    <Image 
                      source={{ uri: setItem.imageUrl }} 
                      style={styles.creatorSetImage}
                      resizeMode="cover"
                    />
                  )}
                  {/* Dark overlay for consistency */}
                  <View style={styles.creatorSetOverlay} />
                  
                  {/* Upvote container - matching search tab UI */}
                  <View style={styles.creatorSetUpvoteContainer}>
                    <TouchableOpacity 
                      style={styles.creatorSetUpvoteIconOnly}
                      onPress={(e) => {
                        e.stopPropagation();
                        console.log('❤️ Upvote creator set item:', setItem.id);
                        // Add upvote logic here
                      }}
                      activeOpacity={0.8}
                      hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                    >
                      <BareUpvoteIcon active={setItem.isLiked || false} size={16} />
                    </TouchableOpacity>
                    <Text style={styles.creatorSetUpvoteCount}>
                      {formatSocialNumber(setItem.upvotes || 0)}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Explore More Section - Other Designers */}
        <View style={styles.exploreMoreSection}>
          <TouchableOpacity onPress={() => handleHeadlinePress('Other Designers to Explore')}>
            <Text style={styles.exploreMoreTitle}>Other Designers to Explore</Text>
          </TouchableOpacity>
          
          {/* Show items starting after creator set items (skip the first creatorSetItemsCount items) */}
          {renderPinterestGrid(relatedItems.slice(creatorSetItemsCount, creatorSetItemsCount + 8), creatorSetItemsCount)}
        </View>

        {/* Inspo Section - More from Other Designers */}
        {relatedItems.length > (creatorSetItemsCount + 8) && (
          <View style={styles.exploreMoreSection}>
            <TouchableOpacity onPress={() => handleHeadlinePress('More Inspiration')}>
              <Text style={styles.exploreMoreTitle}>More Inspiration</Text>
            </TouchableOpacity>
            
            {/* Remaining items from other designers */}
            {renderPinterestGrid(relatedItems.slice(creatorSetItemsCount + 8), creatorSetItemsCount + 8)}
          </View>
        )}
      </ScrollView>
      
      {/* Comment Bottom Sheet - Uses UI Store */}
      <CommentBottomSheet />

      {/* Share Bottom Sheet - Uses UI Store */}
      <ShareBottomSheet />
      
    </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: responsiveSize(16),
    color: activeTheme.colors.text,
  },
  debugText: {
    fontSize: responsiveSize(12),
    color: activeTheme.colors.subtext,
    marginTop: responsiveSize(8),
  },
  // Video control styles - same as search feed
  videoPlayIcon: {
    position: 'absolute',
    top: responsiveSize(16),
    right: responsiveSize(16),
    width: responsiveSize(24),
    height: responsiveSize(24),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11,
  },
  videoMuteIcon: {
    position: 'absolute',
    top: responsiveSize(16),
    left: responsiveSize(16),
    width: responsiveSize(24),
    height: responsiveSize(24),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11,
  },
  videoExpandIcon: {
    position: 'absolute',
    top: responsiveSize(48),
    right: responsiveSize(16),
    width: responsiveSize(24),
    height: responsiveSize(24),
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 11,
  },
  // Back button inside postcard - top left corner with 4px padding
  postcardBackButtonContainer: {
    position: 'absolute',
    top: responsiveSize(4), // 4px from top edge
    left: responsiveSize(4), // 4px from left edge
    zIndex: 1000, // High z-index to ensure it's above everything
    elevation: 1000, // Android elevation
  },
  postcardBackButtonBlur: {
    borderRadius: responsiveSize(12), // Rounded edges for square container
    overflow: 'hidden',
    backgroundColor: '#a2a2fc', // Purple theme color
  },
  postcardBackButton: {
    width: responsiveSize(44), // Square container
    height: responsiveSize(44), // Square container
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: responsiveSize(32),
  },
  postcardContainer: {
    alignItems: 'center',
    paddingTop: responsiveSize(4), // 4px padding from top as requested
    paddingHorizontal: SEARCH_SIDE_PADDING, // Match search feed side padding (4px)
    paddingBottom: 0, // Remove bottom padding to fix spacing issue
  },
  postcard: {
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    position: 'relative',
  },
  postcardImage: {
    width: '100%',
    height: '100%',
  },
  postcardVideoContainer: {
    width: '100%',
    height: '100%',
    aspectRatio: 1,
    overflow: 'hidden',
  },
  darkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.1)', // Subtle dark overlay same as search feed
    zIndex: 1,
  },
  postcardActions: {
    position: 'absolute',
    bottom: responsiveSize(16),
    right: responsiveSize(16),
    flexDirection: 'column',
    alignItems: 'center',
    gap: responsiveSize(8), // Reduced gap to match home feed
    zIndex: 20, // Above dark overlay (same as search feed upvote containers)
  },
  // Designer Avatar Overlay Styles
  designerOverlayComponent: {
    alignItems: 'center',
    marginTop: 0, // Changed from -40px to 0 to move component down
    paddingBottom: 0, // Changed from default to 0
    zIndex: 200, // High z-index for avatar to appear above everything
  },
  designerAvatarContainer: {
    position: 'absolute',
    top: responsiveSize(-40), // Position so 50% (40px) is on postcard, 50% below
    zIndex: 200,
  },
  // Designer Name + Verification Styles
  designerNameContainer: {
    flexDirection: 'row',
    alignItems: 'center', // Perfect vertical centering
    justifyContent: 'center',
    marginTop: responsiveSize(42), // Space for avatar (40px below postcard) + 2px padding
    paddingTop: responsiveSize(2), // Added 2px padding top as requested
    marginBottom: responsiveSize(8), // Reduced from 16px to 8px spacing
    paddingHorizontal: responsiveSize(16),
    gap: 1, // Reduced to 1px for very tight spacing between username and badge
  },
  designerName: {
    fontSize: responsiveSize(16),
    fontWeight: '600',
    color: activeTheme.colors.text,
    textAlign: 'center',
    textAlignVertical: 'center', // Ensure text centers vertically with badge
    includeFontPadding: false, // Remove extra font padding for precise alignment
    lineHeight: Math.round(responsiveSize(16) * 1.125), // Match auto-calculated badge height
  },
  creatorSetSection: {
    paddingHorizontal: responsiveSize(4), // Same as main postcard
    paddingTop: 0, // Remove top padding to get exact 8px spacing
    paddingBottom: responsiveSize(4), // Keep bottom padding
    backgroundColor: activeTheme.colors.background,
  },
  creatorSetTitle: {
    fontSize: responsiveSize(20),
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginBottom: responsiveSize(16),
    paddingHorizontal: responsiveSize(12), // Match carousel padding
  },
  creatorSetScrollView: {
    flexGrow: 0,
  },
  creatorSetCarousel: {
    flexDirection: 'row',
    paddingHorizontal: responsiveSize(4),
    gap: responsiveSize(12),
  },
  creatorSetItem: {
    width: responsiveSize(140), // Increased from 120 to make them more prominent
    height: responsiveSize(175), // Increased from 150 to maintain aspect ratio
    borderRadius: responsiveSize(8),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  creatorSetImage: {
    width: '100%',
    height: '100%',
  },
  creatorSetOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.1)', // Same as main postcard overlay
    zIndex: 1,
  },
  creatorSetUpvoteContainer: {
    position: 'absolute',
    bottom: responsiveSize(8),
    right: responsiveSize(8),
    alignItems: 'center',
    zIndex: 20, // Same as search tab
  },
  creatorSetUpvoteIconOnly: {
    marginBottom: responsiveSize(4),
  },
  creatorSetUpvoteCount: {
    fontSize: responsiveSize(12),
    fontWeight: '600',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  exploreMoreSection: {
    paddingTop: responsiveSize(24),
  },
  exploreMoreTitle: {
    fontSize: responsiveSize(24),
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginBottom: responsiveSize(20),
    paddingHorizontal: responsiveSize(16), // Title padding separate from grid
  },
  relatedItemsGrid: {
    flexDirection: 'row',
    justifyContent: 'center', // Center the columns within the container
    paddingHorizontal: responsiveSize(8), // 8px padding from screen edge borders
    gap: responsiveSize(10), // 10px gap between columns
  },
  relatedColumn: {
    width: RELATED_CONTAINER_WIDTH, // Explicit width to match postcard container width (190px)
    flexDirection: 'column',
    // Removed alignItems: 'center' for Pinterest-style offset alignment
  },
  relatedItemContainer: {
    margin: 0, // Explicit 0 margin
    padding: responsiveSize(4), // 4px transparent padding all sides
    width: RELATED_CONTAINER_WIDTH, // Total 190px width (182px image + 4px padding each side)
    backgroundColor: 'transparent', // Transparent padding container
    marginBottom: responsiveSize(8), // Space between postcards vertically
  },
  relatedItem: {
    borderRadius: responsiveSize(12),
    overflow: 'hidden',
    backgroundColor: activeTheme.colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    position: 'relative',
  },
  relatedItemImage: {
    width: '100%',
    height: '100%',
  },
  relatedItemDarkOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.1)', // Same as main postcard overlay
    zIndex: 1,
  },
  relatedItemOverlay: {
    position: 'absolute',
    bottom: responsiveSize(8),
    right: responsiveSize(8),
    zIndex: 2, // Above dark overlay
  },
  relatedItemUpvote: {
    flexDirection: 'column',
    alignItems: 'center',
    gap: responsiveSize(4),
  },
  relatedItemUpvoteCount: {
    fontSize: responsiveSize(12),
    fontWeight: '600',
    color: 'white',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: activeTheme.colors.background,
  },
  loadingText: {
    fontSize: responsiveSize(16),
    color: activeTheme.colors.text,
    fontWeight: '500',
  },
});
