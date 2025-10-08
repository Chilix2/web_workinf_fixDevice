export type SpotlightItemType = 
  | 'ImagePost4x5'
  | 'ImagePost3x4' 
  | 'ImagePost1x1'
  | 'VideoPost9x16'
  | 'VideoPost1x1'        // Designer intro
  | 'InspoBoard_3Collage' // Moodboard
  | 'ThemeStrip_4Vertical' // Runway/palette
  | 'Collection_1Big3Mini' // Drop showcase
  | 'SimilarSearches'     // Similar searches highlight
  | 'Rivals'              // Rivals highlight
  | 'ImagePost183x228'    // Custom size for postcard 11
  | 'ImagePost183x171'    // Pinterest size 183 × 171 (square-ish)
  | 'ImagePost183x213'    // Pinterest size 183 × 213.75 (3:4 ratio)
  | 'Designer2Highlight'; // Designer 2 highlight with 4-section layout

export interface SpotlightFeedItem {
  id: string;
  type: SpotlightItemType;
  imageUrl?: string;
  videoUrl?: string;
  title?: string;
  description?: string;
  price?: string;
  designer: string;
  designerAvatar?: string;
  isLiked?: boolean;
  upvotes?: number;
  downvotes?: number;
  tags?: string[];
  isHighlight?: boolean; // For special highlight items
  items?: SpotlightFeedItem[]; // For collections and boards
  aspectRatio?: string;
}

// Designer spotlight cadence rules - New Grid Layout
export const SPOTLIGHT_CADENCE = {
  // Fixed positions based on new grid flow
  COLLECTION_POSITIONS: [18], // 18th position only (4th position changed to regular post)
  DESIGNER_INTRO_POSITIONS: [6], // 6th position only 
  // DESIGNER2_HIGHLIGHT_POSITION: 9, // REMOVED PERMANENTLY - was 9th position for Designer 2 highlight
  RIVALS_POSITION: 10, // 10th position (below postcard 9)
  THEME_STRIP_POSITION: 12, // 12th position (moved from 11th to make room for new postcard 11)
  
  // Legacy settings (kept for compatibility)
  DESIGNER_INTRO_POSITION: 6, // Primary designer intro position
  INSPO_BOARD_FREQUENCY: 14, // Every 12-15 posts
  THEME_STRIP_AFTER_INSPO: false, // Now at fixed position
  COLLECTION_SHOWCASE_FREQUENCY: 10, // Showcase drops
  SPONSORED_AFTER_DESIGNER_BLOCKS: 2, // After every 2 designer blocks
  NORMAL_POSTS_BETWEEN_HIGHLIGHTS: 4, // Keep rhythm with normal images
} as const;

// 30 Unique designer profiles with diverse backgrounds and specialties
export const SPOTLIGHT_DESIGNERS = [
  // Original designers (keep existing)
  {
    name: 'Elena Couture',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    specialty: 'Minimalist Elegance',
    bio: 'Creating timeless pieces that speak to the modern woman',
    verified: true,
  },
  {
    name: 'Marco Atelier',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    specialty: 'Sustainable Fashion',
    bio: 'Eco-conscious designs for the conscious consumer',
    verified: true,
  },
  {
    name: 'Luna Boho',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    specialty: 'Bohemian Chic',
    bio: 'Free-spirited designs inspired by wanderlust',
    verified: true,
  },
  {
    name: 'Kai Minimal',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
    specialty: 'Urban Minimalism',
    bio: 'Less is more in the concrete jungle',
    verified: true,
  },
  {
    name: 'Zara Avant',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    specialty: 'Avant-Garde',
    bio: 'Pushing boundaries, redefining fashion',
    verified: true,
  },
  
  // New designers (25 additional)
  {
    name: 'Sage Urban',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face',
    specialty: 'Street Couture',
    bio: 'Where high fashion meets urban culture',
    verified: true,
  },
  {
    name: 'Luna Vintage',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    specialty: 'Retro Revival',
    bio: 'Bringing vintage glamour to modern wardrobes',
    verified: true,
  },
  {
    name: 'Kai Modern',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&h=150&fit=crop&crop=face',
    specialty: 'Contemporary Edge',
    bio: 'Sharp lines, bold statements, modern attitude',
    verified: true,
  },
  {
    name: 'Aria Boho',
    avatar: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=150&h=150&fit=crop&crop=face',
    specialty: 'Bohemian Luxe',
    bio: 'Elevated boho with artisanal craftsmanship',
    verified: true,
  },
  {
    name: 'Phoenix Street',
    avatar: 'https://images.unsplash.com/photo-1463453091185-61582044d556?w=150&h=150&fit=crop&crop=face',
    specialty: 'Urban Rebellion',
    bio: 'Fashion that breaks rules and makes statements',
    verified: true,
  },
  {
    name: 'Rose Classic',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    specialty: 'Timeless Elegance',
    bio: 'Classic silhouettes with contemporary refinement',
    verified: true,
  },
  {
    name: 'Zoe Rebel',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&h=150&fit=crop&crop=face',
    specialty: 'Punk Couture',
    bio: 'Rebellious spirit meets high-end craftsmanship',
    verified: true,
  },
  {
    name: 'Maya Chic',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&h=150&fit=crop&crop=face',
    specialty: 'Effortless Sophistication',
    bio: 'Chic designs for the modern lifestyle',
    verified: true,
  },
  {
    name: 'Alex Bold',
    avatar: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=150&h=150&fit=crop&crop=face',
    specialty: 'Statement Fashion',
    bio: 'Bold colors, dramatic silhouettes, fearless style',
    verified: true,
  },
  {
    name: 'Nova Dreamy',
    avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=150&h=150&fit=crop&crop=face',
    specialty: 'Ethereal Romance',
    bio: 'Dreamy designs that capture hearts and imagination',
    verified: true,
  },
  {
    name: 'Jade Fierce',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&h=150&fit=crop&crop=face',
    specialty: 'Power Dressing',
    bio: 'Empowering women through fierce fashion',
    verified: true,
  },
  {
    name: 'Willow Soft',
    avatar: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=150&h=150&fit=crop&crop=face',
    specialty: 'Gentle Femininity',
    bio: 'Soft textures and flowing silhouettes',
    verified: true,
  },
  {
    name: 'Raven Sharp',
    avatar: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=150&h=150&fit=crop&crop=face',
    specialty: 'Architectural Fashion',
    bio: 'Structured designs with geometric precision',
    verified: true,
  },
  {
    name: 'Amber Warm',
    avatar: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop&crop=face',
    specialty: 'Earthy Elegance',
    bio: 'Warm tones and natural textures',
    verified: true,
  },
  {
    name: 'Azure Cool',
    avatar: 'https://images.unsplash.com/photo-1554568218-0f1715e72254?w=150&h=150&fit=crop&crop=face',
    specialty: 'Cool Minimalism',
    bio: 'Clean lines in cool, calming palettes',
    verified: true,
  },
  {
    name: 'Storm Wild',
    avatar: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=150&h=150&fit=crop&crop=face',
    specialty: 'Untamed Fashion',
    bio: 'Wild patterns and untamed creativity',
    verified: true,
  },
  {
    name: 'Breeze Gentle',
    avatar: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=150&h=150&fit=crop&crop=face',
    specialty: 'Airy Designs',
    bio: 'Light, flowing fabrics that move like a breeze',
    verified: true,
  },
  {
    name: 'Sun Bright',
    avatar: 'https://images.unsplash.com/photo-1506629905607-d2e8d3f5a6c3?w=150&h=150&fit=crop&crop=face',
    specialty: 'Radiant Fashion',
    bio: 'Bright colors that light up any room',
    verified: true,
  },
  {
    name: 'Ocean Deep',
    avatar: 'https://images.unsplash.com/photo-1492707892479-7bc8d5a4ee93?w=150&h=150&fit=crop&crop=face',
    specialty: 'Fluid Couture',
    bio: 'Designs that flow like ocean waves',
    verified: true,
  },
  {
    name: 'Mountain High',
    avatar: 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?w=150&h=150&fit=crop&crop=face',
    specialty: 'Peak Performance',
    bio: 'Fashion that reaches new heights',
    verified: true,
  },
  {
    name: 'Silk Threads',
    avatar: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?w=150&h=150&fit=crop&crop=face',
    specialty: 'Luxury Textiles',
    bio: 'Exquisite fabrics woven into art',
    verified: true,
  },
  {
    name: 'Denim Dreams',
    avatar: 'https://images.unsplash.com/photo-1463100099107-aa0980c362e6?w=150&h=150&fit=crop&crop=face',
    specialty: 'Denim Innovation',
    bio: 'Reimagining denim for the modern world',
    verified: true,
  },
  {
    name: 'Leather Luxe',
    avatar: 'https://images.unsplash.com/photo-1456885284447-7dd4bb8720bf?w=150&h=150&fit=crop&crop=face',
    specialty: 'Leather Artistry',
    bio: 'Crafting luxury from the finest leather',
    verified: true,
  },
  {
    name: 'Cotton Cloud',
    avatar: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=150&h=150&fit=crop&crop=face',
    specialty: 'Comfort Couture',
    bio: 'Luxurious comfort in every thread',
    verified: true,
  },
  {
    name: 'Velvet Vibe',
    avatar: 'https://images.unsplash.com/photo-1428790031246-698d71b6fe3f?w=150&h=150&fit=crop&crop=face',
    specialty: 'Velvet Elegance',
    bio: 'Rich textures and opulent designs',
    verified: true,
  },
  {
    name: 'Neon Nights',
    avatar: 'https://images.unsplash.com/photo-1418065460487-3d7679550c70?w=150&h=150&fit=crop&crop=face',
    specialty: 'Electric Fashion',
    bio: 'Neon colors that electrify the night',
    verified: true,
  },
  {
    name: 'Pastel Days',
    avatar: 'https://images.unsplash.com/photo-1408307429605-7c7d5b2c8b9e?w=150&h=150&fit=crop&crop=face',
    specialty: 'Soft Pastels',
    bio: 'Gentle colors for peaceful moments',
    verified: true,
  },
  {
    name: 'Monochrome Mood',
    avatar: 'https://images.unsplash.com/photo-1396900875592-9e9d2da3b86f?w=150&h=150&fit=crop&crop=face',
    specialty: 'Black & White',
    bio: 'Timeless elegance in monochrome',
    verified: true,
  },
  {
    name: 'Rainbow Rebel',
    avatar: 'https://images.unsplash.com/photo-1564859228273-274232fdb516?w=150&h=150&fit=crop&crop=face',
    specialty: 'Color Revolution',
    bio: 'Breaking boundaries with bold color combinations',
    verified: true,
  },
  {
    name: 'Golden Hour',
    avatar: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=150&h=150&fit=crop&crop=face',
    specialty: 'Warm Metallics',
    bio: 'Capturing the magic of golden hour in fashion',
    verified: true,
  },
];

// Sample content for different spotlight types
export const SPOTLIGHT_CONTENT: Record<SpotlightItemType, Partial<SpotlightFeedItem>[]> = {
  ImagePost4x5: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=500&fit=crop',
      title: 'Minimalist Blazer',
      price: '$189',
      upvotes: 234,
      tags: ['office', 'minimalist'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=500&fit=crop',
      title: 'Summer Midi Dress',
      price: '$125',
      upvotes: 189,
      tags: ['summer', 'dress'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=500&fit=crop',
      title: 'Vintage Denim Jacket',
      price: '$167',
      upvotes: 156,
      tags: ['vintage', 'casual'],
    },
  ],
  ImagePost3x4: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=533&fit=crop',
      title: 'Streetwear Collection',
      price: '$89',
      upvotes: 298,
      tags: ['streetwear', 'urban'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=533&fit=crop',
      title: 'Bohemian Ensemble',
      price: '$145',
      upvotes: 167,
      tags: ['bohemian', 'festival'],
    },
  ],
  ImagePost1x1: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=400&fit=crop',
      title: 'Statement Accessories',
      price: '$67',
      upvotes: 123,
      tags: ['accessories', 'statement'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=400&fit=crop',
      title: 'Casual Friday Look',
      price: '$78',
      upvotes: 201,
      tags: ['casual', 'office'],
    },
  ],
  VideoPost9x16: [
    {
      videoUrl: 'https://example.com/video1.mp4',
      imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=711&fit=crop',
      title: 'Behind the Scenes',
      upvotes: 445,
      tags: ['bts', 'process'],
    },
    {
      videoUrl: 'https://example.com/video2.mp4',
      imageUrl: 'https://images.unsplash.com/photo-1489980557514-251d61e3eeb6?w=400&h=711&fit=crop',
      title: 'Runway Preview',
      upvotes: 567,
      tags: ['runway', 'preview'],
    },
  ],
  VideoPost1x1: [
    {
      videoUrl: 'https://example.com/intro1.mp4',
      imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop',
      title: 'Meet the Designer',
      description: 'Elena shares her inspiration for the new collection',
      upvotes: 789,
      tags: ['designer', 'intro'],
      isHighlight: true,
    },
    {
      videoUrl: 'https://example.com/intro2.mp4',
      imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop',
      title: 'Design Philosophy',
      description: 'Marco explains sustainable fashion principles',
      upvotes: 634,
      tags: ['philosophy', 'sustainable'],
      isHighlight: true,
    },
  ],
  InspoBoard_3Collage: [
    {
      title: 'Urban Minimalism Mood',
      description: 'Clean lines meet city streets',
      items: [
        {
          id: 'mood1',
          imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=400&fit=crop',
        },
        {
          id: 'mood2',
          imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=300&h=400&fit=crop',
        },
        {
          id: 'mood3',
          imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=300&h=400&fit=crop',
        },
      ],
      upvotes: 456,
      tags: ['moodboard', 'minimalist'],
      isHighlight: true,
    },
    {
      title: 'Bohemian Dreams',
      description: 'Free-spirited elegance',
      items: [
        {
          id: 'boho1',
          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=400&fit=crop',
        },
        {
          id: 'boho2',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=300&h=400&fit=crop',
        },
        {
          id: 'boho3',
          imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=300&h=400&fit=crop',
        },
      ],
      upvotes: 378,
      tags: ['moodboard', 'bohemian'],
      isHighlight: true,
    },
  ],
  ThemeStrip_4Vertical: [
    {
      title: 'Color Palette: Earth Tones',
      description: 'Grounded in nature',
      items: [
        {
          id: 'earth1',
          imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=200&h=300&fit=crop',
          title: 'Terracotta',
          price: '$89',
          upvotes: 145,
        },
        {
          id: 'earth2',
          videoUrl: 'https://example.com/earth-video1.mp4',
          imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=200&h=300&fit=crop',
          title: 'Sage Green Video',
          price: '$125',
          upvotes: 234,
        },
        {
          id: 'earth3',
          imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=200&h=300&fit=crop',
          title: 'Warm Beige',
          price: '$67',
          upvotes: 189,
        },
        {
          id: 'earth4',
          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=300&fit=crop',
          title: 'Deep Brown',
          price: '$98',
          upvotes: 156,
        },
        {
          id: 'earth5',
          videoUrl: 'https://example.com/earth-video2.mp4',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&h=300&fit=crop',
          title: 'Clay Video',
          price: '$134',
          upvotes: 278,
        },
        {
          id: 'earth6',
          imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200&h=300&fit=crop',
          title: 'Rust Orange',
          price: '$76',
          upvotes: 167,
        },
        {
          id: 'earth7',
          imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&h=300&fit=crop',
          title: 'Forest Green',
          price: '$112',
          upvotes: 203,
        },
        {
          id: 'earth8',
          videoUrl: 'https://example.com/earth-video3.mp4',
          imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=200&h=300&fit=crop',
          title: 'Earth Tone Video',
          price: '$145',
          upvotes: 289,
        },
        {
          id: 'earth9',
          imageUrl: 'https://images.unsplash.com/photo-1489980557514-251d61e3eeb6?w=200&h=300&fit=crop',
          title: 'Camel Brown',
          price: '$87',
          upvotes: 178,
        },
        {
          id: 'earth10',
          imageUrl: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=200&h=300&fit=crop',
          title: 'Desert Sand',
          price: '$93',
          upvotes: 145,
        },
      ],
      upvotes: 234,
      tags: ['palette', 'earth'],
      isHighlight: true,
    },
    {
      title: 'Runway Essentials',
      description: 'Key pieces from the collection',
      items: [
        {
          id: 'runway1',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=200&h=300&fit=crop',
          title: 'Statement Coat',
        },
        {
          id: 'runway2',
          imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200&h=300&fit=crop',
          title: 'Signature Dress',
        },
        {
          id: 'runway3',
          imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&h=300&fit=crop',
          title: 'Power Blazer',
        },
        {
          id: 'runway4',
          imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=200&h=300&fit=crop',
          title: 'Evening Gown',
        },
      ],
      upvotes: 567,
      tags: ['runway', 'essentials'],
      isHighlight: true,
    },
  ],
  Collection_1Big3Mini: [
    {
      title: 'New Drop: Urban Essentials',
      description: 'Complete your city wardrobe',
      items: [
        {
          id: 'hero',
          imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=500&fit=crop',
          title: 'Hero Piece',
          price: '$189',
        },
        {
          id: 'mini1',
          imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=200&h=200&fit=crop',
          title: 'Complement 1',
          price: '$89',
        },
        {
          id: 'mini2',
          imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=200&h=200&fit=crop',
          title: 'Complement 2',
          price: '$67',
        },
        {
          id: 'mini3',
          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop',
          title: 'Complement 3',
          price: '$123',
        },
      ],
      upvotes: 789,
      tags: ['drop', 'collection'],
      isHighlight: true,
    },
    {
      title: 'Limited Edition: Sustainable Luxe',
      description: 'Eco-conscious elegance',
      items: [
        {
          id: 'eco-hero',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=500&fit=crop',
          title: 'Eco Hero',
          price: '$245',
        },
        {
          id: 'eco-mini1',
          imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=200&h=200&fit=crop',
          title: 'Eco Accessory',
          price: '$78',
        },
        {
          id: 'eco-mini2',
          imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&h=200&fit=crop',
          title: 'Eco Complement',
          price: '$156',
        },
        {
          id: 'eco-mini3',
          imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=200&h=200&fit=crop',
          title: 'Eco Statement',
          price: '$198',
        },
      ],
      upvotes: 634,
      tags: ['limited', 'sustainable'],
      isHighlight: true,
    },
  ],
  ImagePost183x228: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=183&h=228&fit=crop',
      title: 'Custom Dimension Piece',
      price: '$199',
      upvotes: 267,
      tags: ['custom', 'exclusive'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=183&h=228&fit=crop',
      title: 'Signature Design',
      price: '$155',
      upvotes: 198,
      tags: ['signature', 'designer'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=183&h=228&fit=crop',
      title: 'Limited Edition',
      price: '$289',
      upvotes: 234,
      tags: ['limited', 'premium'],
    },
  ],
  ImagePost183x171: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=183&h=171&fit=crop',
      title: 'Square Style',
      price: '$145',
      upvotes: 298,
      tags: ['square', 'modern'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=183&h=171&fit=crop',
      title: 'Compact Design',
      price: '$125',
      upvotes: 167,
      tags: ['compact', 'clean'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=183&h=171&fit=crop',
      title: 'Minimalist Look',
      price: '$89',
      upvotes: 234,
      tags: ['minimal', 'chic'],
    },
  ],
  ImagePost183x213: [
    {
      imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=183&h=213&fit=crop',
      title: 'Classic Ratio',
      price: '$178',
      upvotes: 312,
      tags: ['classic', 'timeless'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=183&h=213&fit=crop',
      title: 'Portrait Style',
      price: '$156',
      upvotes: 245,
      tags: ['portrait', 'elegant'],
    },
    {
      imageUrl: 'https://images.unsplash.com/photo-1489980557514-251d61e3eeb6?w=183&h=213&fit=crop',
      title: 'Balanced Frame',
      price: '$134',
      upvotes: 189,
      tags: ['balanced', 'refined'],
    },
  ],
  SimilarSearches: [
    {
      title: 'Similar Searches',
      description: 'Explore related fashion trends',
      upvotes: 156,
      tags: ['similar', 'trending'],
      isHighlight: true,
      items: [
        {
          id: 'search1',
          imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=128&h=73&fit=crop',
          title: 'Minimalist Blazers',
          type: 'ImagePost4x5',
          designer: 'Search Result',
        },
        {
          id: 'search2', 
          imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=128&h=73&fit=crop',
          title: 'Summer Dresses',
          type: 'ImagePost4x5',
          designer: 'Search Result',
        },
        {
          id: 'search3',
          imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=128&h=73&fit=crop',
          title: 'Vintage Denim',
          type: 'ImagePost4x5', 
          designer: 'Search Result',
        },
        {
          id: 'search4',
          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=128&h=73&fit=crop',
          title: 'Streetwear',
          type: 'ImagePost4x5',
          designer: 'Search Result',
        },
        {
          id: 'search5',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=128&h=73&fit=crop',
          title: 'Bohemian Style',
          type: 'ImagePost4x5',
          designer: 'Search Result',
        },
      ],
    },
  ],
  Designer2Highlight: [
    {
      title: 'Designer 2',
      description: 'Innovative fashion with modern aesthetics',
      upvotes: 342,
      tags: ['designer', 'modern', 'innovative'],
      isHighlight: true,
      items: [
        {
          id: 'video1',
          imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=183&h=183&fit=crop',
          videoUrl: 'https://example.com/designer2-intro.mp4',
          title: 'Designer Intro Video',
          type: 'VideoPost1x1',
          designer: 'Designer 2',
        },
        {
          id: 'photo1',
          imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=183&h=73&fit=crop',
          title: 'Stacked Photo 1',
          type: 'ImagePost4x5',
          designer: 'Designer 2',
        },
        {
          id: 'photo2',
          imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=183&h=73&fit=crop',
          title: 'Stacked Photo 2',
          type: 'ImagePost4x5',
          designer: 'Designer 2',
        },
        {
          id: 'photo3',
          imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=91&h=122&fit=crop',
          title: 'Vertical Photo 1',
          type: 'ImagePost3x4',
          designer: 'Designer 2',
        },
        {
          id: 'photo4',
          imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=91&h=122&fit=crop',
          title: 'Vertical Photo 2',
          type: 'ImagePost3x4',
          designer: 'Designer 2',
        },
        {
          id: 'photo5',
          imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=183&h=275&fit=crop',
          title: 'Tall Photo',
          type: 'ImagePost4x5',
          designer: 'Designer 2',
        },
      ],
    },
  ],
  Rivals: [
    {
      title: 'Rivals',
      description: 'Designer competition showcase',
      upvotes: 234,
      tags: ['rivals', 'competition'],
      isHighlight: true,
      items: [
        {
          id: 'rival1',
          videoUrl: 'https://www.pexels.com/video/a-person-holding-an-orange-handbag-8798159/',
          imageUrl: 'https://images.pexels.com/videos/8798159/pexels-photo-8798159.jpeg?w=183&h=183&fit=crop',
          title: 'Orange Handbag',
          type: 'VideoPost1x1',
          designer: 'MART PRODUCTION',
        },
        {
          id: 'rival2',
          videoUrl: 'https://www.pexels.com/video/woman-putting-flowers-to-her-bag-8798408/', 
          imageUrl: 'https://images.pexels.com/videos/8798408/pexels-photo-8798408.jpeg?w=183&h=183&fit=crop',
          title: 'Flowers in Bag',
          type: 'VideoPost1x1',
          designer: 'MART PRODUCTION',
        },
      ],
    },
  ],
};
