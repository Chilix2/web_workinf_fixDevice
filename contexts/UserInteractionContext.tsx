import React, { createContext, useContext, useState, useEffect } from 'react';
import { SearchFeedItem } from '../constants/mockSearchData';
import { SpotlightFeedItem } from '../constants/designerSpotlightTypes';

export interface HistoryItem {
  id: string;
  title: string;
  imageUrl: string;
  videoUrl?: string;
  designer: string;
  designerImage: string;
  timestamp: Date;
  category: 'upvoted' | 'recently_viewed' | 'moq_status' | 'saved' | 'shared' | 'purchased';
  originalItem: SearchFeedItem | SpotlightFeedItem;
  isDesigner: boolean;
}

interface UserInteractionContextType {
  likedItems: Set<string>;
  historyItems: HistoryItem[];
  recentlyViewed: Set<string>;
  toggleLike: (itemId: string, item: SearchFeedItem | SpotlightFeedItem) => void;
  addToHistory: (item: SearchFeedItem | SpotlightFeedItem, category: HistoryItem['category']) => void;
  getHistoryByCategory: (category: HistoryItem['category']) => HistoryItem[];
  isLiked: (itemId: string) => boolean;
}

const UserInteractionContext = createContext<UserInteractionContextType | undefined>(undefined);

export const useUserInteraction = () => {
  const context = useContext(UserInteractionContext);
  if (!context) {
    throw new Error('useUserInteraction must be used within a UserInteractionProvider');
  }
  return context;
};

// Designer avatar mapping from existing mock data (30 unique designers)
const getDesignerAvatar = (designerName: string): string => {
  const designerAvatars: Record<string, string> = {
    // Original designers
    'Elena Couture': 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    'Marco Atelier': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    'Luna Boho': 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    'Kai Minimal': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    'Zara Avant': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    
    // Designer usernames from mockSearchData (30 total)
    'couture_elena': 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    'atelier_marco': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    'avant_garde_zara': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    'luxe_alessandro': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    'minimalist_yuki': 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    'futuristic_nova': 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=150&h=150&fit=crop&crop=face',
    'romantic_celeste': 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    'edgy_phoenix': 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=150&h=150&fit=crop&crop=face',
    'sustainable_iris': 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=150&h=150&fit=crop&crop=face',
    'haute_couture_max': 'https://images.unsplash.com/photo-1456885284447-7dd4bb8720bf?w=150&h=150&fit=crop&crop=face',
    
    // New designers (20 additional)
    'urban_sage': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    'vintage_luna': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    'modern_kai': 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face',
    'boho_aria': 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=150&h=150&fit=crop&crop=face',
    'street_phoenix': 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=150&h=150&fit=crop&crop=face',
    'classic_rose': 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&h=150&fit=crop&crop=face',
    'rebel_zoe': 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&h=150&fit=crop&crop=face',
    'chic_maya': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
    'bold_alex': 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=150&h=150&fit=crop&crop=face',
    'dreamy_nova': 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop&crop=face',
    'fierce_jade': 'https://images.unsplash.com/photo-1554568218-0f1715e72254?w=150&h=150&fit=crop&crop=face',
    'soft_willow': 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=150&h=150&fit=crop&crop=face',
    'sharp_raven': 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=150&h=150&fit=crop&crop=face',
    'warm_amber': 'https://images.unsplash.com/photo-1506629905607-d2e8d3f5a6c3?w=150&h=150&fit=crop&crop=face',
    'cool_azure': 'https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?w=150&h=150&fit=crop&crop=face',
    'wild_storm': 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=150&h=150&fit=crop&crop=face',
    'gentle_breeze': 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=150&h=150&fit=crop&crop=face',
    'bright_sun': 'https://images.unsplash.com/photo-1463100099107-aa0980c362e6?w=150&h=150&fit=crop&crop=face',
    'deep_ocean': 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=150&h=150&fit=crop&crop=face',
    'high_mountain': 'https://images.unsplash.com/photo-1428790031246-698d71b6fe3f?w=150&h=150&fit=crop&crop=face',
    'silk_threads': 'https://images.unsplash.com/photo-1418065460487-3d7679550c70?w=150&h=150&fit=crop&crop=face',
    'denim_dreams': 'https://images.unsplash.com/photo-1408307429605-7c7d5b2c8b9e?w=150&h=150&fit=crop&crop=face',
    'leather_luxe': 'https://images.unsplash.com/photo-1396900875592-9e9d2da3b86f?w=150&h=150&fit=crop&crop=face',
    'cotton_cloud': 'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=150&h=150&fit=crop&crop=face',
    'velvet_vibe': 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=150&h=150&fit=crop&crop=face',
    'neon_nights': 'https://images.unsplash.com/photo-1500917293891-ef795e70e1f6?w=150&h=150&fit=crop&crop=face',
    'pastel_days': 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    'monochrome_mood': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    'rainbow_rebel': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    'golden_hour': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    
    // User usernames from mockSearchData
    'fashionista_emma': 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    'style_maven': 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    'trendy_alex': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    'chic_sophia': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    'urban_maya': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    'boho_luna': 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    'minimal_kai': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    'vintage_rose': 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    'edgy_zoe': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    'classic_james': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
  };

  return designerAvatars[designerName] || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face';
};

// Convert SearchFeedItem or SpotlightFeedItem to HistoryItem
const convertToHistoryItem = (
  item: SearchFeedItem | SpotlightFeedItem, 
  category: HistoryItem['category']
): HistoryItem => {
  // Handle SearchFeedItem
  if ('username' in item && 'isDesigner' in item) {
    const searchItem = item as SearchFeedItem;
    return {
      id: searchItem.id,
      title: searchItem.title || 'Untitled',
      imageUrl: searchItem.imageUrl,
      videoUrl: searchItem.mediaType === 'video' ? searchItem.imageUrl : undefined,
      designer: searchItem.username,
      designerImage: getDesignerAvatar(searchItem.username),
      timestamp: new Date(),
      category,
      originalItem: searchItem,
      isDesigner: searchItem.isDesigner,
    };
  }
  
  // Handle SpotlightFeedItem
  const spotlightItem = item as SpotlightFeedItem;
  return {
    id: spotlightItem.id,
    title: spotlightItem.title || 'Untitled',
    imageUrl: spotlightItem.imageUrl || '',
    videoUrl: spotlightItem.videoUrl,
    designer: spotlightItem.designer,
    designerImage: getDesignerAvatar(spotlightItem.designer),
    timestamp: new Date(),
    category,
    originalItem: spotlightItem,
    isDesigner: true, // SpotlightFeedItems are typically from designers
  };
};

export const UserInteractionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [likedItems, setLikedItems] = useState<Set<string>>(new Set());
  const [historyItems, setHistoryItems] = useState<HistoryItem[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Set<string>>(new Set());

  const toggleLike = (itemId: string, item: SearchFeedItem | SpotlightFeedItem) => {
    setLikedItems(prev => {
      const newLikedItems = new Set(prev);
      if (newLikedItems.has(itemId)) {
        newLikedItems.delete(itemId);
        // Remove from history when unliked
        setHistoryItems(prevHistory => 
          prevHistory.filter(historyItem => 
            !(historyItem.id === itemId && historyItem.category === 'upvoted')
          )
        );
      } else {
        newLikedItems.add(itemId);
        // Add to history when liked
        addToHistory(item, 'upvoted');
      }
      return newLikedItems;
    });
  };

  const addToHistory = (item: SearchFeedItem | SpotlightFeedItem, category: HistoryItem['category']) => {
    const historyItem = convertToHistoryItem(item, category);
    
    setHistoryItems(prev => {
      // Remove existing item with same id and category to avoid duplicates
      const filtered = prev.filter(h => !(h.id === historyItem.id && h.category === category));
      // Add new item at the beginning (most recent first)
      return [historyItem, ...filtered];
    });

    // Also add to recently viewed if not already there
    if (category !== 'recently_viewed') {
      setRecentlyViewed(prev => new Set([...prev, item.id]));
    }
  };

  const getHistoryByCategory = (category: HistoryItem['category']): HistoryItem[] => {
    return historyItems
      .filter(item => item.category === category)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  };

  const isLiked = (itemId: string): boolean => {
    return likedItems.has(itemId);
  };

  // Initialize with some mock history data for demonstration
  useEffect(() => {
    // This would normally be loaded from persistent storage
    const mockHistoryItems: HistoryItem[] = [
      {
        id: 'mock_history_1',
        title: 'Blue Denim Jacket',
        imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
        designer: 'couture_elena',
        designerImage: getDesignerAvatar('couture_elena'),
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        category: 'upvoted',
        originalItem: {
          id: 'mock_history_1',
          type: 'post',
          imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
          title: 'Blue Denim Jacket',
          likes: 234,
          superVotes: 45,
          isLiked: true,
          category: 'outerwear',
          style: 'casual',
          colors: ['blue', 'white'],
          userId: 'd_couture_elena',
          username: 'couture_elena',
          isDesigner: true,
          mediaType: 'image',
        } as SearchFeedItem,
        isDesigner: true,
      },
      {
        id: 'mock_history_2',
        title: 'Summer Floral Dress',
        imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
        designer: 'romantic_celeste',
        designerImage: getDesignerAvatar('romantic_celeste'),
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        category: 'recently_viewed',
        originalItem: {
          id: 'mock_history_2',
          type: 'post',
          imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
          title: 'Summer Floral Dress',
          likes: 189,
          superVotes: 32,
          isLiked: false,
          category: 'dresses',
          style: 'romantic',
          colors: ['pink', 'green'],
          userId: 'd_romantic_celeste',
          username: 'romantic_celeste',
          isDesigner: true,
          mediaType: 'image',
        } as SearchFeedItem,
        isDesigner: true,
      },
    ];

    setHistoryItems(mockHistoryItems);
    setLikedItems(new Set(['mock_history_1']));
    setRecentlyViewed(new Set(['mock_history_1', 'mock_history_2']));
  }, []);

  return (
    <UserInteractionContext.Provider
      value={{
        likedItems,
        historyItems,
        recentlyViewed,
        toggleLike,
        addToHistory,
        getHistoryByCategory,
        isLiked,
      }}
    >
      {children}
    </UserInteractionContext.Provider>
  );
};
