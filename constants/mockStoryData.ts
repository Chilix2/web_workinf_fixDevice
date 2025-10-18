import { StoryCreator } from '../types/story';

// Clothing styles for different profiles
const clothingStyles = [
  'Futuristic', 'Minimalist', 'Rock', 'Vintage', 'Boho', 'Preppy', 'Gothic', 'Streetwear',
  'Cottagecore', 'Y2K', 'Grunge', 'Academia', 'Kawaii', 'Cyberpunk', 'Retro', 'Avant-garde',
  'Romantic', 'Edgy', 'Classic', 'Hipster', 'Sporty', 'Elegant', 'Casual', 'Formal',
  'Artsy', 'Punk', 'Indie', 'Chic', 'Urban', 'Bohemian', 'Contemporary', 'Traditional',
  'Alternative', 'Sophisticated', 'Trendy', 'Timeless', 'Experimental', 'Luxurious',
  'Eclectic', 'Minimalistic', 'Maximalist', 'Sustainable', 'High-fashion', 'Fast-fashion',
  'Couture', 'Ready-to-wear', 'Athleisure', 'Business-casual', 'Festival'
];

// Generate story content for different types
const generateStoryContent = (style: string, isDesigner: boolean) => {
  const storyTypes = ['image', 'video'] as const;
  const stories = [];
  
  // Each user gets max 2 stories
  const storyCount = Math.floor(Math.random() * 2) + 1; // 1-2 stories per creator
  
  for (let i = 0; i < storyCount; i++) {
    const type = storyTypes[Math.floor(Math.random() * storyTypes.length)];
    const storyId = `story_${i}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Large collection of unique fashion images from multiple sources
    const allFashionImages = [
      // Pexels Fashion Images
      'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/3755706/pexels-photo-3755706.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/3394658/pexels-photo-3394658.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1381553/pexels-photo-1381553.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/2613260/pexels-photo-2613260.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/3651597/pexels-photo-3651597.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/2100063/pexels-photo-2100063.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/3394651/pexels-photo-3394651.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1689731/pexels-photo-1689731.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1759622/pexels-photo-1759622.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/1884581/pexels-photo-1884581.jpeg?auto=compress&cs=tinysrgb&w=800',
      'https://images.pexels.com/photos/2043590/pexels-photo-2043590.jpeg?auto=compress&cs=tinysrgb&w=800',
      
      // Unsplash Fashion Images
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1489980557514-251d61e3eeb6?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1544957992-20514f595d6f?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1564557287817-3785e38ec1f5?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1571513722275-4b41940f54b8?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1612198188060-c7c2a3b66eae?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1618932260643-eee4a2f652a6?w=800&auto=format&fit=crop',
      
      // Lifestyle & Product Images
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800&auto=format&fit=crop',
    ];

    // Short fashion/lifestyle videos for testing video functionality
    const fashionVideos = [
      'https://videos.pexels.com/video-files/3571264/3571264-uhd_2560_1440_30fps.mp4', // Fashion model walking
      'https://videos.pexels.com/video-files/4890259/4890259-uhd_2560_1440_25fps.mp4', // Clothing showcase
      'https://videos.pexels.com/video-files/4623380/4623380-uhd_2560_1440_25fps.mp4', // Style presentation
    ];

    // Shuffle arrays to ensure randomness
    const shuffledImages = [...allFashionImages].sort(() => Math.random() - 0.5);
    const shuffledVideos = [...fashionVideos].sort(() => Math.random() - 0.5);
    
    // Select media based on type
    const uri = type === 'video' 
      ? shuffledVideos[i % shuffledVideos.length]
      : shuffledImages[i % shuffledImages.length];
    
    stories.push({
      id: storyId,
      type,
      uri,
      durationMs: type === 'image' ? 5000 : 15000,
      seen: Math.random() < 0.3, // 30% chance of being seen
      linkUrl: isDesigner && Math.random() < 0.4 ? 'https://example.com/collection' : undefined,
      createdAt: new Date(Date.now() - (i + 1) * 60 * 60 * 1000).toISOString(), // Stories from 1-4 hours ago
      thumbnailUri: uri,
      isDesigner, // Add flag to distinguish designer stories
    });
  }
  
  return stories.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

// Fixed user profiles (5 users) - STABLE, no random generation
const getFixedUserProfiles = (): StoryCreator[] => {
  return [
    {
      id: 'u_fashionista_emma',
      username: 'fashionista_emma',
      displayName: 'Fashionista Emma',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
      muted: false,
      isVerified: false,
      isFollowing: true,
      stories: [
        {
          id: 'story_emma_1',
          type: 'video',
          uri: 'https://www.flexclip.com/template/0c66bf9d-rhythm-fashion-wear/?ratio=0.56338',
          durationMs: 15000,
          seen: false,
          createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg',
          isDesigner: false,
        },
        {
          id: 'story_emma_2',
          type: 'image',
          uri: 'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg',
          durationMs: 5000,
          seen: false,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg',
          isDesigner: false,
        }
      ]
    },
    {
      id: 'u_style_maven',
      username: 'style_maven',
      displayName: 'Style Maven',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
      muted: false,
      isVerified: false,
      isFollowing: true,
      stories: [
        {
          id: 'story_maven_1',
          type: 'video',
          uri: 'https://www.flexclip.com/template/9126e02c-instagram-story-fashion-promo/?ratio=0.56338',
          durationMs: 15000,
          seen: false,
          createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg',
          isDesigner: false,
        }
      ]
    },
    {
      id: 'u_trendy_alex',
      username: 'trendy_alex',
      displayName: 'Trendy Alex',
      avatar: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg',
      muted: false,
      isVerified: false,
      isFollowing: false,
      stories: [
        {
          id: 'story_alex_1',
          type: 'video',
          uri: 'https://videos.pexels.com/video-files/4623380/4623380-uhd_2560_1440_25fps.mp4',
          durationMs: 15000,
          seen: false,
          createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.pexels.com/photos/3755706/pexels-photo-3755706.jpeg',
          isDesigner: false,
        },
        {
          id: 'story_alex_2',
          type: 'image',
          uri: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg',
          durationMs: 5000,
          seen: true,
          createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg',
          isDesigner: false,
        }
      ]
    },
    {
      id: 'u_chic_sophia',
      username: 'chic_sophia',
      displayName: 'Chic Sophia',
      avatar: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg',
      muted: false,
      isVerified: false,
      isFollowing: true,
      stories: [
        {
          id: 'story_sophia_1',
          type: 'image',
          uri: 'https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg',
          durationMs: 5000,
          seen: false,
          createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg',
          isDesigner: false,
        }
      ]
    },
    {
      id: 'u_urban_maya',
      username: 'urban_maya',
      displayName: 'Urban Maya',
      avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg',
      muted: false,
      isVerified: false,
      isFollowing: true,
      stories: [
        {
          id: 'story_maya_1',
          type: 'image',
          uri: 'https://images.pexels.com/photos/3394658/pexels-photo-3394658.jpeg',
          durationMs: 5000,
          seen: false,
          createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.pexels.com/photos/3394658/pexels-photo-3394658.jpeg',
          isDesigner: false,
        },
        {
          id: 'story_maya_2',
          type: 'image',
          uri: 'https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg',
          durationMs: 5000,
          seen: false,
          createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg',
          isDesigner: false,
        }
      ]
    }
  ];
};

// Legacy function for compatibility - now returns fixed users
const generateUserProfiles = (): StoryCreator[] => {
  return getFixedUserProfiles();
};

// No loop needed - return fixed data directly
// (This function now just returns the fixed profiles)

// Fixed designer profiles (5 designers) - STABLE, no random generation
const getFixedDesignerProfiles = (): StoryCreator[] => {
  return [
    {
      id: 'd_couture_elena',
      username: 'couture_elena',
      displayName: 'Couture Elena',
      avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg',
      muted: false,
      isVerified: true,
      isFollowing: true,
      stories: [
        {
          id: 'story_elena_1',
          type: 'image',
          uri: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800',
          durationMs: 5000,
          seen: false,
          linkUrl: 'https://example.com/collection',
          createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800',
          isDesigner: true,
        },
        {
          id: 'story_elena_2',
          type: 'image',
          uri: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800',
          durationMs: 5000,
          seen: false,
          linkUrl: 'https://example.com/collection',
          createdAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=800',
          isDesigner: true,
        }
      ]
    },
    {
      id: 'd_atelier_marco',
      username: 'atelier_marco',
      displayName: 'Atelier Marco',
      avatar: 'https://images.pexels.com/photos/1680172/pexels-photo-1680172.jpeg',
      muted: false,
      isVerified: true,
      isFollowing: false,
      stories: [
        {
          id: 'story_marco_1',
          type: 'image',
          uri: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800',
          durationMs: 5000,
          seen: false,
          createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800',
          isDesigner: true,
        }
      ]
    },
    {
      id: 'd_avant_garde_zara',
      username: 'avant_garde_zara',
      displayName: 'Avant Garde Zara',
      avatar: 'https://images.pexels.com/photos/1559486/pexels-photo-1559486.jpeg',
      muted: false,
      isVerified: true,
      isFollowing: true,
      stories: [
        {
          id: 'story_zara_1',
          type: 'image',
          uri: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
          durationMs: 5000,
          seen: false,
          createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800',
          isDesigner: true,
        },
        {
          id: 'story_zara_2',
          type: 'image',
          uri: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800',
          durationMs: 5000,
          seen: true,
          createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800',
          isDesigner: true,
        }
      ]
    },
    {
      id: 'd_luxe_alessandro',
      username: 'luxe_alessandro',
      displayName: 'Luxe Alessandro',
      avatar: 'https://images.pexels.com/photos/1758144/pexels-photo-1758144.jpeg',
      muted: false,
      isVerified: true,
      isFollowing: true,
      stories: [
        {
          id: 'story_alessandro_1',
          type: 'image',
          uri: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800',
          durationMs: 5000,
          seen: false,
          linkUrl: 'https://example.com/collection',
          createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=800',
          isDesigner: true,
        }
      ]
    },
    {
      id: 'd_minimalist_yuki',
      username: 'minimalist_yuki',
      displayName: 'Minimalist Yuki',
      avatar: 'https://images.pexels.com/photos/1674752/pexels-photo-1674752.jpeg',
      muted: false,
      isVerified: true,
      isFollowing: false,
      stories: [
        {
          id: 'story_yuki_1',
          type: 'image',
          uri: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800',
          durationMs: 5000,
          seen: false,
          createdAt: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800',
          isDesigner: true,
        },
        {
          id: 'story_yuki_2',
          type: 'image',
          uri: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800',
          durationMs: 5000,
          seen: false,
          createdAt: new Date(Date.now() - 105 * 60 * 1000).toISOString(),
          thumbnailUri: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800',
          isDesigner: true,
        }
      ]
    }
  ];
};

// Legacy function for compatibility - now returns fixed designers
const generateDesignerProfiles = (): StoryCreator[] => {
  return getFixedDesignerProfiles();
};

// Pre-generated stable random mix - this array is created once and never changes
const STABLE_RANDOM_MIX = [
  // This is a pre-shuffled mix of user and designer indices
  // All 10 unique profiles (5 users + 5 designers) for maximum variety and scrolling
  { type: 'designer', index: 0 }, // couture_elena (most recent)
  { type: 'user', index: 0 },     // fashionista_emma  
  { type: 'designer', index: 3 }, // luxe_alessandro
  { type: 'user', index: 1 },     // style_maven
  { type: 'designer', index: 1 }, // atelier_marco
  { type: 'user', index: 3 },     // chic_sophia
  { type: 'designer', index: 4 }, // minimalist_yuki
  { type: 'user', index: 2 },     // trendy_alex
  { type: 'designer', index: 2 }, // avant_garde_zara
  { type: 'user', index: 4 },     // urban_maya
];

// Combine all profiles with STABLE RANDOM MIX - mixed but consistent order
export const getAllStoryCreators = (): StoryCreator[] => {
  const users = getFixedUserProfiles();
  const designers = getFixedDesignerProfiles();
  
  // Use the pre-generated stable mix to create a consistent random order
  const mixedStories: StoryCreator[] = [];
  
  for (const item of STABLE_RANDOM_MIX) {
    if (item.type === 'user' && item.index < users.length) {
      mixedStories.push(users[item.index]);
    } else if (item.type === 'designer' && item.index < designers.length) {
      mixedStories.push(designers[item.index]);
    }
  }
  
  return mixedStories;
};

// Export individual functions for testing
export { generateUserProfiles, generateDesignerProfiles };
