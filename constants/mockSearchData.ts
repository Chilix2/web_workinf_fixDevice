// Search Feed Item Interface
export interface SearchFeedItem {
  // Production database fields
  id: string;
  user_id: string;
  username: string;
  
  media_urls: string[];
  media_types: ('image' | 'video')[];
  caption: string;
  thumbnail_url?: string;
  
  outfit_tags: string[];
  brand_tags: string[];
  style_category: string;
  occasion: string;
  season: string;
  
  likes_count: number;
  comments_count: number;
  shares_count: number;
  saves_count: number;
  views_count: number;
  
  user_type: 'designer' | 'user';
  is_verified: boolean;
  
  visibility: 'public' | 'private' | 'friends';
  comments_enabled: boolean;
  
  created_at: string;
  updated_at: string;
  published_at: string;
  
  // Legacy compatibility fields
  type: string;
  imageUrl: string;
  title: string;
  upvotes: number;
  downvotes: number;
  superVotes: number;
  isLiked: boolean;
  isDisliked: boolean;
  recommendationScore: number;
  recommendationReason: string;
  
  // Set organization
  setId: string;
  setPosition: number;
  
  // Video-specific fields
  pexelsVideoId?: number;
}

// HARDCODED FIXED POSTCARDS - Exactly 4 sets, one per vintage designer
const HARDCODED_POSTCARDS: SearchFeedItem[] = [
  // ============= SET 3.1: Luna (Vintage Designer) =============
  {
    id: 'luna_post_1',
    user_id: 'd_vintage_luna',
    username: 'vintage_luna',
    
    media_urls: ['https://videos.pexels.com/video-files/6118045/6118045-hd_1920_1080_30fps.mp4'],
    media_types: ['video'],
    caption: 'Vintage Mirror Moments',
    thumbnail_url: 'https://images.pexels.com/videos/6118045/pexels-photo-6118045.jpeg',
    
    outfit_tags: ['vintage', 'mirror', 'styling'],
    brand_tags: ['Luna Vintage'],
    style_category: 'vintage',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 1850,
    comments_count: 222,
    shares_count: 93,
    saves_count: 278,
    views_count: 18500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-23T12:00:00Z',
    updated_at: '2024-01-23T12:00:00Z',
    published_at: '2024-01-23T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/videos/6118045/pexels-photo-6118045.jpeg',
    title: 'Vintage Mirror Moments',
    upvotes: 1850,
    downvotes: 37,
    superVotes: 278,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.91,
    recommendationReason: 'trending',
    
    setId: 'set_31',
    setPosition: 0,
    pexelsVideoId: 6118045,
  },
  {
    id: 'luna_post_2',
    user_id: 'd_vintage_luna',
    username: 'vintage_luna',
    
    media_urls: ['https://images.unsplash.com/photo-1544957992-20349e4a0b5a?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Brown Vintage Styling',
    thumbnail_url: 'https://images.unsplash.com/photo-1544957992-20349e4a0b5a?w=400&h=600&fit=crop',
    
    outfit_tags: ['vintage', 'brown', 'styling'],
    brand_tags: ['Luna Vintage'],
    style_category: 'vintage',
    occasion: 'casual',
    season: 'autumn',
    
    likes_count: 1200,
    comments_count: 144,
    shares_count: 60,
    saves_count: 180,
    views_count: 12000,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-18T09:00:00Z',
    updated_at: '2024-01-18T09:00:00Z',
    published_at: '2024-01-18T09:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1544957992-20349e4a0b5a?w=400&h=600&fit=crop',
    title: 'Brown Vintage Styling',
    upvotes: 1200,
    downvotes: 24,
    superVotes: 180,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.88,
    recommendationReason: 'for_you',
    
    setId: 'set_31',
    setPosition: 1,
  },
  {
    id: 'luna_post_3',
    user_id: 'd_vintage_luna',
    username: 'vintage_luna',
    
    media_urls: ['https://images.pexels.com/photos/6109667/pexels-photo-6109667.jpeg'],
    media_types: ['image'],
    caption: 'Vintage Style Portrait',
    thumbnail_url: 'https://images.pexels.com/photos/6109667/pexels-photo-6109667.jpeg',
    
    outfit_tags: ['vintage', 'style', 'portrait'],
    brand_tags: ['Luna Vintage'],
    style_category: 'vintage',
    occasion: 'casual',
    season: 'spring',
    
    likes_count: 1320,
    comments_count: 158,
    shares_count: 66,
    saves_count: 198,
    views_count: 13200,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-20T11:00:00Z',
    updated_at: '2024-01-20T11:00:00Z',
    published_at: '2024-01-20T11:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/6109667/pexels-photo-6109667.jpeg',
    title: 'Vintage Style Portrait',
    upvotes: 1320,
    downvotes: 26,
    superVotes: 198,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.86,
    recommendationReason: 'for_you',
    
    setId: 'set_31',
    setPosition: 2,
  },

  // ============= SET 3.2: Elena (Vintage Designer) =============
  {
    id: 'elena_post_1',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://videos.pexels.com/video-files/4650064/4650064-hd_1920_1080_25fps.mp4'],
    media_types: ['video'],
    caption: 'Elegant Autumn Styling Session',
    thumbnail_url: 'https://images.pexels.com/videos/4650064/pexels-photo-4650064.jpeg',
    
    outfit_tags: ['elegant', 'autumn', 'styling'],
    brand_tags: ['Elena Couture'],
    style_category: 'elegant styling',
    occasion: 'casual elegant',
    season: 'autumn',
    
    likes_count: 2100,
    comments_count: 245,
    shares_count: 110,
    saves_count: 315,
    views_count: 21000,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-22T16:00:00Z',
    updated_at: '2024-01-22T16:00:00Z',
    published_at: '2024-01-22T16:00:00Z',
    
    type: 'video',
    imageUrl: 'https://images.pexels.com/videos/4650064/pexels-photo-4650064.jpeg',
    title: 'Elegant Autumn Styling Session',
    upvotes: 2100,
    downvotes: 42,
    superVotes: 315,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.93,
    recommendationReason: 'trending',
    
    setId: 'set_32',
    setPosition: 0,
    pexelsVideoId: 4650064,
  },
  {
    id: 'elena_post_2',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://images.pexels.com/photos/5119415/pexels-photo-5119415.jpeg'],
    media_types: ['image'],
    caption: 'Elegant Black Crew Neck & Gray Coat',
    thumbnail_url: 'https://images.pexels.com/photos/5119415/pexels-photo-5119415.jpeg',
    
    outfit_tags: ['elegant', 'black', 'gray coat'],
    brand_tags: ['Elena Couture'],
    style_category: 'elegant styling',
    occasion: 'casual elegant',
    season: 'autumn',
    
    likes_count: 1890,
    comments_count: 203,
    shares_count: 95,
    saves_count: 267,
    views_count: 18900,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-19T13:00:00Z',
    updated_at: '2024-01-19T13:00:00Z',
    published_at: '2024-01-19T13:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/5119415/pexels-photo-5119415.jpeg',
    title: 'Elegant Black Crew Neck & Gray Coat',
    upvotes: 1890,
    downvotes: 38,
    superVotes: 267,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.89,
    recommendationReason: 'for_you',
    
    setId: 'set_32',
    setPosition: 1,
  },
  {
    id: 'elena_post_3',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://images.pexels.com/photos/4646993/pexels-photo-4646993.jpeg'],
    media_types: ['image'],
    caption: 'Romantic Couple Portrait',
    thumbnail_url: 'https://images.pexels.com/photos/4646993/pexels-photo-4646993.jpeg',
    
    outfit_tags: ['romantic', 'couple', 'portrait'],
    brand_tags: ['Elena Couture'],
    style_category: 'romantic styling',
    occasion: 'romantic',
    season: 'all',
    
    likes_count: 1650,
    comments_count: 178,
    shares_count: 82,
    saves_count: 234,
    views_count: 16500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-16T18:00:00Z',
    updated_at: '2024-01-16T18:00:00Z',
    published_at: '2024-01-16T18:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/4646993/pexels-photo-4646993.jpeg',
    title: 'Romantic Couple Portrait',
    upvotes: 1650,
    downvotes: 33,
    superVotes: 234,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.87,
    recommendationReason: 'for_you',
    
    setId: 'set_32',
    setPosition: 2,
  },

  // ============= SET 3.3: Marco (Vintage Designer) =============
  {
    id: 'marco_post_1',
    user_id: 'd_atelier_marco',
    username: 'atelier_marco',
    
    media_urls: ['https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Sustainable Organic Cotton Collection',
    thumbnail_url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=600&fit=crop',
    
    outfit_tags: ['sustainable', 'organic', 'eco-friendly'],
    brand_tags: ['Atelier Marco'],
    style_category: 'sustainable fashion',
    occasion: 'casual',
    season: 'summer',
    
    likes_count: 1450,
    comments_count: 167,
    shares_count: 73,
    saves_count: 218,
    views_count: 14500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-21T10:00:00Z',
    updated_at: '2024-01-21T10:00:00Z',
    published_at: '2024-01-21T10:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=600&fit=crop',
    title: 'Sustainable Organic Cotton Collection',
    upvotes: 1450,
    downvotes: 29,
    superVotes: 218,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.85,
    recommendationReason: 'for_you',
    
    setId: 'set_33',
    setPosition: 0,
  },
  {
    id: 'marco_post_2',
    user_id: 'd_atelier_marco',
    username: 'atelier_marco',
    
    media_urls: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Sustainable Business Attire',
    thumbnail_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop',
    
    outfit_tags: ['business', 'sustainable', 'professional'],
    brand_tags: ['Atelier Marco'],
    style_category: 'sustainable business',
    occasion: 'business',
    season: 'all',
    
    likes_count: 1280,
    comments_count: 145,
    shares_count: 64,
    saves_count: 192,
    views_count: 12800,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-17T14:00:00Z',
    updated_at: '2024-01-17T14:00:00Z',
    published_at: '2024-01-17T14:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop',
    title: 'Sustainable Business Attire',
    upvotes: 1280,
    downvotes: 26,
    superVotes: 192,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.83,
    recommendationReason: 'for_you',
    
    setId: 'set_33',
    setPosition: 1,
  },
  {
    id: 'marco_post_3',
    user_id: 'd_atelier_marco',
    username: 'atelier_marco',
    
    media_urls: ['https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Casual Sustainable Fashion',
    thumbnail_url: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=600&fit=crop',
    
    outfit_tags: ['casual', 'sustainable', 'everyday'],
    brand_tags: ['Atelier Marco'],
    style_category: 'sustainable casual',
    occasion: 'casual',
    season: 'spring',
    
    likes_count: 1180,
    comments_count: 134,
    shares_count: 58,
    saves_count: 177,
    views_count: 11800,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-15T12:00:00Z',
    updated_at: '2024-01-15T12:00:00Z',
    published_at: '2024-01-15T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=600&fit=crop',
    title: 'Casual Sustainable Fashion',
    upvotes: 1180,
    downvotes: 24,
    superVotes: 177,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.81,
    recommendationReason: 'for_you',
    
    setId: 'set_33',
    setPosition: 2,
  },

  // ============= SET 3.4: Zara (Vintage Designer) =============
  {
    id: 'zara_post_1',
    user_id: 'd_avant_garde_zara',
    username: 'avant_garde_zara',
    
    media_urls: ['https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Avant-garde Street Expression',
    thumbnail_url: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=600&fit=crop',
    
    outfit_tags: ['avant-garde', 'street', 'experimental'],
    brand_tags: ['Zara Avant'],
    style_category: 'avant-garde',
    occasion: 'street',
    season: 'all',
    
    likes_count: 1750,
    comments_count: 198,
    shares_count: 89,
    saves_count: 263,
    views_count: 17500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-24T15:00:00Z',
    updated_at: '2024-01-24T15:00:00Z',
    published_at: '2024-01-24T15:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=600&fit=crop',
    title: 'Avant-garde Street Expression',
    upvotes: 1750,
    downvotes: 35,
    superVotes: 263,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.90,
    recommendationReason: 'trending',
    
    setId: 'set_34',
    setPosition: 0,
  },
  {
    id: 'zara_post_2',
    user_id: 'd_avant_garde_zara',
    username: 'avant_garde_zara',
    
    media_urls: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Experimental Fashion Design',
    thumbnail_url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
    
    outfit_tags: ['experimental', 'design', 'innovative'],
    brand_tags: ['Zara Avant'],
    style_category: 'experimental',
    occasion: 'artistic',
    season: 'all',
    
    likes_count: 1620,
    comments_count: 184,
    shares_count: 81,
    saves_count: 243,
    views_count: 16200,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-20T17:00:00Z',
    updated_at: '2024-01-20T17:00:00Z',
    published_at: '2024-01-20T17:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
    title: 'Experimental Fashion Design',
    upvotes: 1620,
    downvotes: 32,
    superVotes: 243,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.89,
    recommendationReason: 'trending',
    
    setId: 'set_34',
    setPosition: 1,
  },
  {
    id: 'zara_post_3',
    user_id: 'd_avant_garde_zara',
    username: 'avant_garde_zara',
    
    media_urls: ['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Tokyo Street Fashion Inspiration',
    thumbnail_url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
    
    outfit_tags: ['tokyo', 'street', 'inspiration'],
    brand_tags: ['Zara Avant'],
    style_category: 'tokyo street',
    occasion: 'street',
    season: 'all',
    
    likes_count: 1480,
    comments_count: 167,
    shares_count: 74,
    saves_count: 222,
    views_count: 14800,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-18T16:00:00Z',
    updated_at: '2024-01-18T16:00:00Z',
    published_at: '2024-01-18T16:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
    title: 'Tokyo Street Fashion Inspiration',
    upvotes: 1480,
    downvotes: 30,
    superVotes: 222,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.88,
    recommendationReason: 'for_you',
    
    setId: 'set_34',
    setPosition: 2,
  },

  // ============= SET 4.1: Sparkle & Fizz (Event/Party Designer) =============
  {
    id: 'sparkle_post_1',
    user_id: 'd_party_celebration',
    username: 'sparkle_fizz',
    
    media_urls: ['https://images.unsplash.com/photo-1566479179817-c0e3b2e1c0b0?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Glittering Party Perfection ✨',
    thumbnail_url: 'https://images.unsplash.com/photo-1566479179817-c0e3b2e1c0b0?w=400&h=600&fit=crop',
    
    outfit_tags: ['party', 'glitter', 'celebration'],
    brand_tags: ['Sparkle & Fizz'],
    style_category: 'party',
    occasion: 'party',
    season: 'all',
    
    likes_count: 2100,
    comments_count: 285,
    shares_count: 124,
    saves_count: 356,
    views_count: 21000,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-01T19:00:00Z',
    updated_at: '2024-02-01T19:00:00Z',
    published_at: '2024-02-01T19:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1566479179817-c0e3b2e1c0b0?w=400&h=600&fit=crop',
    title: 'Glittering Party Perfection',
    upvotes: 2100,
    downvotes: 42,
    superVotes: 356,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.94,
    recommendationReason: 'trending',
    
    setId: 'set_41',
    setPosition: 0,
  },
  {
    id: 'sparkle_post_2',
    user_id: 'd_party_celebration',
    username: 'sparkle_fizz',
    
    media_urls: ['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Celebration Ready Outfit 🎉',
    thumbnail_url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
    
    outfit_tags: ['celebration', 'party', 'outfit'],
    brand_tags: ['Sparkle & Fizz'],
    style_category: 'party',
    occasion: 'celebration',
    season: 'all',
    
    likes_count: 1890,
    comments_count: 234,
    shares_count: 98,
    saves_count: 287,
    views_count: 18900,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-02T20:00:00Z',
    updated_at: '2024-02-02T20:00:00Z',
    published_at: '2024-02-02T20:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
    title: 'Celebration Ready Outfit',
    upvotes: 1890,
    downvotes: 38,
    superVotes: 287,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.92,
    recommendationReason: 'for_you',
    
    setId: 'set_41',
    setPosition: 1,
  },
  {
    id: 'sparkle_post_3',
    user_id: 'd_party_celebration',
    username: 'sparkle_fizz',
    
    media_urls: ['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Sparkling Night Out Look ✨',
    thumbnail_url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
    
    outfit_tags: ['sparkling', 'night', 'party'],
    brand_tags: ['Sparkle & Fizz'],
    style_category: 'party',
    occasion: 'night out',
    season: 'all',
    
    likes_count: 1750,
    comments_count: 198,
    shares_count: 87,
    saves_count: 245,
    views_count: 17500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-03T21:00:00Z',
    updated_at: '2024-02-03T21:00:00Z',
    published_at: '2024-02-03T21:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
    title: 'Sparkling Night Out Look',
    upvotes: 1750,
    downvotes: 35,
    superVotes: 245,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.90,
    recommendationReason: 'trending',
    
    setId: 'set_41',
    setPosition: 2,
  },
  {
    id: 'sparkle_post_4',
    user_id: 'd_party_celebration',
    username: 'sparkle_fizz',
    
    media_urls: ['https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Festive Party Elegance 🎊',
    thumbnail_url: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&h=600&fit=crop',
    
    outfit_tags: ['festive', 'party', 'elegant'],
    brand_tags: ['Sparkle & Fizz'],
    style_category: 'party',
    occasion: 'festive',
    season: 'all',
    
    likes_count: 1980,
    comments_count: 267,
    shares_count: 112,
    saves_count: 334,
    views_count: 19800,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-04T18:00:00Z',
    updated_at: '2024-02-04T18:00:00Z',
    published_at: '2024-02-04T18:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400&h=600&fit=crop',
    title: 'Festive Party Elegance',
    upvotes: 1980,
    downvotes: 40,
    superVotes: 334,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.93,
    recommendationReason: 'for_you',
    
    setId: 'set_41',
    setPosition: 3,
  },

  // ============= SET 4.2: Bubbly Chic (Event/Party Designer) =============
  {
    id: 'bubbly_post_1',
    user_id: 'd_cocktail_glam',
    username: 'bubbly_chic',
    
    media_urls: ['https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Cocktail Hour Elegance 🍸',
    thumbnail_url: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop',
    
    outfit_tags: ['cocktail', 'elegant', 'chic'],
    brand_tags: ['Bubbly Chic'],
    style_category: 'cocktail',
    occasion: 'cocktail party',
    season: 'all',
    
    likes_count: 2250,
    comments_count: 312,
    shares_count: 138,
    saves_count: 389,
    views_count: 22500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-05T19:00:00Z',
    updated_at: '2024-02-05T19:00:00Z',
    published_at: '2024-02-05T19:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop',
    title: 'Cocktail Hour Elegance',
    upvotes: 2250,
    downvotes: 45,
    superVotes: 389,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.95,
    recommendationReason: 'trending',
    
    setId: 'set_42',
    setPosition: 0,
  },
  {
    id: 'bubbly_post_2',
    user_id: 'd_cocktail_glam',
    username: 'bubbly_chic',
    
    media_urls: ['https://images.unsplash.com/photo-1490725263030-1f0521cec8ec?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Champagne Dreams ✨',
    thumbnail_url: 'https://images.unsplash.com/photo-1490725263030-1f0521cec8ec?w=400&h=600&fit=crop',
    
    outfit_tags: ['champagne', 'party', 'glamour'],
    brand_tags: ['Bubbly Chic'],
    style_category: 'cocktail',
    occasion: 'celebration',
    season: 'all',
    
    likes_count: 1920,
    comments_count: 241,
    shares_count: 102,
    saves_count: 298,
    views_count: 19200,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-06T20:00:00Z',
    updated_at: '2024-02-06T20:00:00Z',
    published_at: '2024-02-06T20:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1490725263030-1f0521cec8ec?w=400&h=600&fit=crop',
    title: 'Champagne Dreams',
    upvotes: 1920,
    downvotes: 38,
    superVotes: 298,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.93,
    recommendationReason: 'for_you',
    
    setId: 'set_42',
    setPosition: 1,
  },
  {
    id: 'bubbly_post_3',
    user_id: 'd_cocktail_glam',
    username: 'bubbly_chic',
    
    media_urls: ['https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Sophisticated Soirée Style 🥂',
    thumbnail_url: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop',
    
    outfit_tags: ['sophisticated', 'soiree', 'elegant'],
    brand_tags: ['Bubbly Chic'],
    style_category: 'cocktail',
    occasion: 'soiree',
    season: 'all',
    
    likes_count: 1780,
    comments_count: 203,
    shares_count: 89,
    saves_count: 251,
    views_count: 17800,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-07T21:00:00Z',
    updated_at: '2024-02-07T21:00:00Z',
    published_at: '2024-02-07T21:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop',
    title: 'Sophisticated Soirée Style',
    upvotes: 1780,
    downvotes: 36,
    superVotes: 251,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.91,
    recommendationReason: 'trending',
    
    setId: 'set_42',
    setPosition: 2,
  },
  {
    id: 'bubbly_post_4',
    user_id: 'd_cocktail_glam',
    username: 'bubbly_chic',
    
    media_urls: ['https://images.unsplash.com/photo-1583396060232-04545a40c5ed?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Glamorous Evening Affair 💫',
    thumbnail_url: 'https://images.unsplash.com/photo-1583396060232-04545a40c5ed?w=400&h=600&fit=crop',
    
    outfit_tags: ['glamorous', 'evening', 'affair'],
    brand_tags: ['Bubbly Chic'],
    style_category: 'cocktail',
    occasion: 'evening event',
    season: 'all',
    
    likes_count: 2010,
    comments_count: 274,
    shares_count: 116,
    saves_count: 342,
    views_count: 20100,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-08T18:00:00Z',
    updated_at: '2024-02-08T18:00:00Z',
    published_at: '2024-02-08T18:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1583396060232-04545a40c5ed?w=400&h=600&fit=crop',
    title: 'Glamorous Evening Affair',
    upvotes: 2010,
    downvotes: 40,
    superVotes: 342,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.94,
    recommendationReason: 'for_you',
    
    setId: 'set_42',
    setPosition: 3,
  },

  // ============= SET 4.3: Midnight Muse (Event/Party Designer) =============
  {
    id: 'midnight_post_1',
    user_id: 'd_night_out_chic',
    username: 'midnight_muse',
    
    media_urls: ['https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Midnight Magic Moments 🌙',
    thumbnail_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop',
    
    outfit_tags: ['midnight', 'magic', 'night'],
    brand_tags: ['Midnight Muse'],
    style_category: 'night out',
    occasion: 'night out',
    season: 'all',
    
    likes_count: 2180,
    comments_count: 296,
    shares_count: 129,
    saves_count: 367,
    views_count: 21800,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-09T22:00:00Z',
    updated_at: '2024-02-09T22:00:00Z',
    published_at: '2024-02-09T22:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop',
    title: 'Midnight Magic Moments',
    upvotes: 2180,
    downvotes: 44,
    superVotes: 367,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.95,
    recommendationReason: 'trending',
    
    setId: 'set_43',
    setPosition: 0,
  },
  {
    id: 'midnight_post_2',
    user_id: 'd_night_out_chic',
    username: 'midnight_muse',
    
    media_urls: ['https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'City Lights & Night Vibes 🌃',
    thumbnail_url: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop',
    
    outfit_tags: ['city', 'night', 'vibes'],
    brand_tags: ['Midnight Muse'],
    style_category: 'night out',
    occasion: 'club night',
    season: 'all',
    
    likes_count: 1850,
    comments_count: 226,
    shares_count: 95,
    saves_count: 279,
    views_count: 18500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-10T23:00:00Z',
    updated_at: '2024-02-10T23:00:00Z',
    published_at: '2024-02-10T23:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop',
    title: 'City Lights & Night Vibes',
    upvotes: 1850,
    downvotes: 37,
    superVotes: 279,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.92,
    recommendationReason: 'for_you',
    
    setId: 'set_43',
    setPosition: 1,
  },
  {
    id: 'midnight_post_3',
    user_id: 'd_night_out_chic',
    username: 'midnight_muse',
    
    media_urls: ['https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'After Dark Elegance 🌟',
    thumbnail_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop',
    
    outfit_tags: ['after dark', 'elegant', 'night'],
    brand_tags: ['Midnight Muse'],
    style_category: 'night out',
    occasion: 'evening',
    season: 'all',
    
    likes_count: 1720,
    comments_count: 194,
    shares_count: 85,
    saves_count: 241,
    views_count: 17200,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-11T20:00:00Z',
    updated_at: '2024-02-11T20:00:00Z',
    published_at: '2024-02-11T20:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop',
    title: 'After Dark Elegance',
    upvotes: 1720,
    downvotes: 34,
    superVotes: 241,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.90,
    recommendationReason: 'trending',
    
    setId: 'set_43',
    setPosition: 2,
  },
  {
    id: 'midnight_post_4',
    user_id: 'd_night_out_chic',
    username: 'midnight_muse',
    
    media_urls: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Moonlight & Mystique 🌙✨',
    thumbnail_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop',
    
    outfit_tags: ['moonlight', 'mystique', 'night'],
    brand_tags: ['Midnight Muse'],
    style_category: 'night out',
    occasion: 'special night',
    season: 'all',
    
    likes_count: 1960,
    comments_count: 259,
    shares_count: 108,
    saves_count: 325,
    views_count: 19600,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-12T21:00:00Z',
    updated_at: '2024-02-12T21:00:00Z',
    published_at: '2024-02-12T21:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop',
    title: 'Moonlight & Mystique',
    upvotes: 1960,
    downvotes: 39,
    superVotes: 325,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.93,
    recommendationReason: 'for_you',
    
    setId: 'set_43',
    setPosition: 3,
  },

  // ============= SET 4.4: Confetti Couture (Event/Party Designer) =============
  {
    id: 'confetti_post_1',
    user_id: 'd_festive_couture',
    username: 'confetti_couture',
    
    media_urls: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Celebration Couture Collection 🎊',
    thumbnail_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop',
    
    outfit_tags: ['celebration', 'couture', 'festive'],
    brand_tags: ['Confetti Couture'],
    style_category: 'event couture',
    occasion: 'gala',
    season: 'all',
    
    likes_count: 2320,
    comments_count: 318,
    shares_count: 142,
    saves_count: 401,
    views_count: 23200,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-13T19:00:00Z',
    updated_at: '2024-02-13T19:00:00Z',
    published_at: '2024-02-13T19:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop',
    title: 'Celebration Couture Collection',
    upvotes: 2320,
    downvotes: 46,
    superVotes: 401,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.96,
    recommendationReason: 'trending',
    
    setId: 'set_44',
    setPosition: 0,
  },
  {
    id: 'confetti_post_2',
    user_id: 'd_festive_couture',
    username: 'confetti_couture',
    
    media_urls: ['https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Wedding Guest Perfection 💎',
    thumbnail_url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
    
    outfit_tags: ['wedding', 'guest', 'perfection'],
    brand_tags: ['Confetti Couture'],
    style_category: 'event couture',
    occasion: 'wedding',
    season: 'all',
    
    likes_count: 2050,
    comments_count: 278,
    shares_count: 120,
    saves_count: 354,
    views_count: 20500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-14T20:00:00Z',
    updated_at: '2024-02-14T20:00:00Z',
    published_at: '2024-02-14T20:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
    title: 'Wedding Guest Perfection',
    upvotes: 2050,
    downvotes: 41,
    superVotes: 354,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.94,
    recommendationReason: 'for_you',
    
    setId: 'set_44',
    setPosition: 1,
  },
  {
    id: 'confetti_post_3',
    user_id: 'd_festive_couture',
    username: 'confetti_couture',
    
    media_urls: ['https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Gala Night Glamour 👑',
    thumbnail_url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
    
    outfit_tags: ['gala', 'night', 'glamour'],
    brand_tags: ['Confetti Couture'],
    style_category: 'event couture',
    occasion: 'gala night',
    season: 'all',
    
    likes_count: 1890,
    comments_count: 231,
    shares_count: 98,
    saves_count: 284,
    views_count: 18900,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-15T21:00:00Z',
    updated_at: '2024-02-15T21:00:00Z',
    published_at: '2024-02-15T21:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
    title: 'Gala Night Glamour',
    upvotes: 1890,
    downvotes: 38,
    superVotes: 284,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.92,
    recommendationReason: 'trending',
    
    setId: 'set_44',
    setPosition: 2,
  },
  {
    id: 'confetti_post_4',
    user_id: 'd_festive_couture',
    username: 'confetti_couture',
    
    media_urls: ['https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Red Carpet Ready 🌟',
    thumbnail_url: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=400&h=600&fit=crop',
    
    outfit_tags: ['red carpet', 'ready', 'glamour'],
    brand_tags: ['Confetti Couture'],
    style_category: 'event couture',
    occasion: 'red carpet',
    season: 'all',
    
    likes_count: 2140,
    comments_count: 289,
    shares_count: 126,
    saves_count: 371,
    views_count: 21400,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-16T18:00:00Z',
    updated_at: '2024-02-16T18:00:00Z',
    published_at: '2024-02-16T18:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=400&h=600&fit=crop',
    title: 'Red Carpet Ready',
    upvotes: 2140,
    downvotes: 43,
    superVotes: 371,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.95,
    recommendationReason: 'for_you',
    
    setId: 'set_44',
    setPosition: 3,
  },

  // ============= SET 3.0.1: Blank Designer 1 (4 postcards for new layout) =============
  {
    id: 'blank_301_post_1',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://via.placeholder.com/400x400/6B7280/FFFFFF?text=1'],
    media_types: ['image'],
    caption: 'Placeholder Design 1',
    thumbnail_url: 'https://via.placeholder.com/400x400/6B7280/FFFFFF?text=1',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 100,
    comments_count: 10,
    shares_count: 5,
    saves_count: 20,
    views_count: 1000,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T10:00:00Z',
    updated_at: '2024-02-20T10:00:00Z',
    published_at: '2024-02-20T10:00:00Z',
    
    type: 'post',
    imageUrl: 'https://via.placeholder.com/400x400/6B7280/FFFFFF?text=1',
    title: 'Placeholder Design 1',
    upvotes: 100,
    downvotes: 5,
    superVotes: 20,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.70,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 0,
  },
  {
    id: 'blank_301_post_2',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 2',
    thumbnail_url: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 95,
    comments_count: 8,
    shares_count: 4,
    saves_count: 18,
    views_count: 950,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T11:00:00Z',
    updated_at: '2024-02-20T11:00:00Z',
    published_at: '2024-02-20T11:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=600&fit=crop',
    title: 'Placeholder Design 2',
    upvotes: 95,
    downvotes: 4,
    superVotes: 18,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.68,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 1,
  },
  {
    id: 'blank_301_post_3',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 3',
    thumbnail_url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 88,
    comments_count: 7,
    shares_count: 3,
    saves_count: 15,
    views_count: 880,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T12:00:00Z',
    updated_at: '2024-02-20T12:00:00Z',
    published_at: '2024-02-20T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
    title: 'Placeholder Design 3',
    upvotes: 88,
    downvotes: 3,
    superVotes: 15,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.65,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 2,
  },
  {
    id: 'blank_301_post_4',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 4',
    thumbnail_url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 92,
    comments_count: 9,
    shares_count: 4,
    saves_count: 17,
    views_count: 920,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T13:00:00Z',
    updated_at: '2024-02-20T13:00:00Z',
    published_at: '2024-02-20T13:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
    title: 'Placeholder Design 4',
    upvotes: 92,
    downvotes: 4,
    superVotes: 17,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.67,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 3,
  },

  // ============= SET 3.01wmc: All images updated to grey placeholders =============
// For efficiency, using grey placeholder images instead of Unsplash
// Pattern: https://via.placeholder.com/400x400/6B7280/FFFFFF?text=[NUMBER]
// All Set 3.01wmc images (positions 0-18) now use grey placeholders numbered 1-19
  // Set 2 (positions 4-6)
  {
    id: 'blank_301_post_5',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 5',
    thumbnail_url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 87,
    comments_count: 6,
    shares_count: 3,
    saves_count: 14,
    views_count: 870,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T14:00:00Z',
    updated_at: '2024-02-20T14:00:00Z',
    published_at: '2024-02-20T14:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop',
    title: 'Placeholder Design 5',
    upvotes: 87,
    downvotes: 3,
    superVotes: 14,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.64,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 4,
  },
  {
    id: 'blank_301_post_6',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 6',
    thumbnail_url: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 91,
    comments_count: 8,
    shares_count: 4,
    saves_count: 16,
    views_count: 910,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T15:00:00Z',
    updated_at: '2024-02-20T15:00:00Z',
    published_at: '2024-02-20T15:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop',
    title: 'Placeholder Design 6',
    upvotes: 91,
    downvotes: 4,
    superVotes: 16,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.66,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 5,
  },
  {
    id: 'blank_301_post_7',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 7',
    thumbnail_url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 85,
    comments_count: 7,
    shares_count: 3,
    saves_count: 13,
    views_count: 850,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T16:00:00Z',
    updated_at: '2024-02-20T16:00:00Z',
    published_at: '2024-02-20T16:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
    title: 'Placeholder Design 7',
    upvotes: 85,
    downvotes: 3,
    superVotes: 13,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.63,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 6,
  },

  // Set 3 (positions 7-9)
  {
    id: 'blank_301_post_8',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 8',
    thumbnail_url: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 93,
    comments_count: 9,
    shares_count: 4,
    saves_count: 17,
    views_count: 930,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T17:00:00Z',
    updated_at: '2024-02-20T17:00:00Z',
    published_at: '2024-02-20T17:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=400&h=600&fit=crop',
    title: 'Placeholder Design 8',
    upvotes: 93,
    downvotes: 4,
    superVotes: 17,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.67,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 7,
  },
  {
    id: 'blank_301_post_9',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1583396060232-04545a40c5ed?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 9',
    thumbnail_url: 'https://images.unsplash.com/photo-1583396060232-04545a40c5ed?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 89,
    comments_count: 8,
    shares_count: 3,
    saves_count: 15,
    views_count: 890,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T18:00:00Z',
    updated_at: '2024-02-20T18:00:00Z',
    published_at: '2024-02-20T18:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1583396060232-04545a40c5ed?w=400&h=600&fit=crop',
    title: 'Placeholder Design 9',
    upvotes: 89,
    downvotes: 3,
    superVotes: 15,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.65,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 8,
  },
  {
    id: 'blank_301_post_10',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 10',
    thumbnail_url: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 96,
    comments_count: 10,
    shares_count: 5,
    saves_count: 19,
    views_count: 960,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T19:00:00Z',
    updated_at: '2024-02-20T19:00:00Z',
    published_at: '2024-02-20T19:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop',
    title: 'Placeholder Design 10',
    upvotes: 96,
    downvotes: 4,
    superVotes: 19,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.69,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 9,
  },

  // Set 4 (positions 10-12)
  {
    id: 'blank_301_post_11',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1490725263030-1f0521cec8ec?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 11',
    thumbnail_url: 'https://images.unsplash.com/photo-1490725263030-1f0521cec8ec?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 82,
    comments_count: 6,
    shares_count: 2,
    saves_count: 12,
    views_count: 820,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T20:00:00Z',
    updated_at: '2024-02-20T20:00:00Z',
    published_at: '2024-02-20T20:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1490725263030-1f0521cec8ec?w=400&h=600&fit=crop',
    title: 'Placeholder Design 11',
    upvotes: 82,
    downvotes: 2,
    superVotes: 12,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.62,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 10,
  },
  {
    id: 'blank_301_post_12',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 12',
    thumbnail_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 88,
    comments_count: 7,
    shares_count: 3,
    saves_count: 14,
    views_count: 880,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T21:00:00Z',
    updated_at: '2024-02-20T21:00:00Z',
    published_at: '2024-02-20T21:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop',
    title: 'Placeholder Design 12',
    upvotes: 88,
    downvotes: 3,
    superVotes: 14,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.64,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 11,
  },
  {
    id: 'blank_301_post_13',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 13',
    thumbnail_url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 94,
    comments_count: 9,
    shares_count: 4,
    saves_count: 18,
    views_count: 940,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T22:00:00Z',
    updated_at: '2024-02-20T22:00:00Z',
    published_at: '2024-02-20T22:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop',
    title: 'Placeholder Design 13',
    upvotes: 94,
    downvotes: 4,
    superVotes: 18,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.68,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 12,
  },

  // Set 5 (positions 13-15)
  {
    id: 'blank_301_post_14',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 14',
    thumbnail_url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 90,
    comments_count: 8,
    shares_count: 3,
    saves_count: 16,
    views_count: 900,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-20T23:00:00Z',
    updated_at: '2024-02-20T23:00:00Z',
    published_at: '2024-02-20T23:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=600&fit=crop',
    title: 'Placeholder Design 14',
    upvotes: 90,
    downvotes: 3,
    superVotes: 16,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.66,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 13,
  },
  {
    id: 'blank_301_post_15',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 15',
    thumbnail_url: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 97,
    comments_count: 11,
    shares_count: 5,
    saves_count: 20,
    views_count: 970,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T00:00:00Z',
    updated_at: '2024-02-21T00:00:00Z',
    published_at: '2024-02-21T00:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=400&h=600&fit=crop',
    title: 'Placeholder Design 15',
    upvotes: 97,
    downvotes: 5,
    superVotes: 20,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.70,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 14,
  },
  {
    id: 'blank_301_post_16',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 16',
    thumbnail_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 86,
    comments_count: 7,
    shares_count: 3,
    saves_count: 13,
    views_count: 860,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T01:00:00Z',
    updated_at: '2024-02-21T01:00:00Z',
    published_at: '2024-02-21T01:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=600&fit=crop',
    title: 'Placeholder Design 16',
    upvotes: 86,
    downvotes: 3,
    superVotes: 13,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.63,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 15,
  },

  // Set 6 (positions 16-18)
  {
    id: 'blank_301_post_17',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 17',
    thumbnail_url: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 92,
    comments_count: 8,
    shares_count: 4,
    saves_count: 17,
    views_count: 920,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T02:00:00Z',
    updated_at: '2024-02-21T02:00:00Z',
    published_at: '2024-02-21T02:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
    title: 'Placeholder Design 17',
    upvotes: 92,
    downvotes: 4,
    superVotes: 17,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.67,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 16,
  },
  {
    id: 'blank_301_post_18',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 18',
    thumbnail_url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 95,
    comments_count: 9,
    shares_count: 4,
    saves_count: 18,
    views_count: 950,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T03:00:00Z',
    updated_at: '2024-02-21T03:00:00Z',
    published_at: '2024-02-21T03:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=600&fit=crop',
    title: 'Placeholder Design 18',
    upvotes: 95,
    downvotes: 4,
    superVotes: 18,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.68,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 17,
  },
  {
    id: 'blank_301_post_19',
    user_id: 'd_blank_301',
    username: 'blank_designer_301',
    
    media_urls: ['https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design 19',
    thumbnail_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.1'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 84,
    comments_count: 6,
    shares_count: 2,
    saves_count: 12,
    views_count: 840,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T04:00:00Z',
    updated_at: '2024-02-21T04:00:00Z',
    published_at: '2024-02-21T04:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop',
    title: 'Placeholder Design 19',
    upvotes: 84,
    downvotes: 2,
    superVotes: 12,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.62,
    recommendationReason: 'placeholder',
    
    setId: 'set_301wmc',
    setPosition: 18,
  },

  // ============= SET 3.0.2: Blank Designer 2 (4 postcards for new layout) =============
  {
    id: 'blank_302_post_1',
    user_id: 'd_blank_302',
    username: 'blank_designer_302',
    
    media_urls: ['https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design A',
    thumbnail_url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.2'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 105,
    comments_count: 12,
    shares_count: 6,
    saves_count: 22,
    views_count: 1050,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T10:00:00Z',
    updated_at: '2024-02-21T10:00:00Z',
    published_at: '2024-02-21T10:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=600&fit=crop',
    title: 'Placeholder Design A',
    upvotes: 105,
    downvotes: 5,
    superVotes: 22,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.72,
    recommendationReason: 'placeholder',
    
    setId: 'set_302wmc',
    setPosition: 0,
  },
  {
    id: 'blank_302_post_2',
    user_id: 'd_blank_302',
    username: 'blank_designer_302',
    
    media_urls: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design B',
    thumbnail_url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.2'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 98,
    comments_count: 10,
    shares_count: 5,
    saves_count: 19,
    views_count: 980,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T11:00:00Z',
    updated_at: '2024-02-21T11:00:00Z',
    published_at: '2024-02-21T11:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop',
    title: 'Placeholder Design B',
    upvotes: 98,
    downvotes: 4,
    superVotes: 19,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.69,
    recommendationReason: 'placeholder',
    
    setId: 'set_302wmc',
    setPosition: 1,
  },
  {
    id: 'blank_302_post_3',
    user_id: 'd_blank_302',
    username: 'blank_designer_302',
    
    media_urls: ['https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design C',
    thumbnail_url: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.2'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 90,
    comments_count: 8,
    shares_count: 4,
    saves_count: 16,
    views_count: 900,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T12:00:00Z',
    updated_at: '2024-02-21T12:00:00Z',
    published_at: '2024-02-21T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop',
    title: 'Placeholder Design C',
    upvotes: 90,
    downvotes: 3,
    superVotes: 16,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.66,
    recommendationReason: 'placeholder',
    
    setId: 'set_302wmc',
    setPosition: 2,
  },
  {
    id: 'blank_302_post_4',
    user_id: 'd_blank_302',
    username: 'blank_designer_302',
    
    media_urls: ['https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Placeholder Design D',
    thumbnail_url: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
    
    outfit_tags: ['placeholder', 'blank', 'design'],
    brand_tags: ['Blank Designer 3.0.2'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 94,
    comments_count: 9,
    shares_count: 4,
    saves_count: 18,
    views_count: 940,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-21T13:00:00Z',
    updated_at: '2024-02-21T13:00:00Z',
    published_at: '2024-02-21T13:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
    title: 'Placeholder Design D',
    upvotes: 94,
    downvotes: 4,
    superVotes: 18,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.68,
    recommendationReason: 'placeholder',
    
    setId: 'set_302wmc',
    setPosition: 3,
  },

  // ============= SET 5.0: Blank Designer 5.0 (5 postcards for new layout) =============
  {
    id: 'blank_50_post_1',
    user_id: 'd_blank_50',
    username: 'blank_designer_50',
    
    media_urls: ['https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Top+Left'],
    media_types: ['image'],
    caption: 'Top Left Square',
    thumbnail_url: 'https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Top+Left',
    
    outfit_tags: ['placeholder', 'square', 'top'],
    brand_tags: ['Blank Designer 5.0'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 120,
    comments_count: 15,
    shares_count: 8,
    saves_count: 25,
    views_count: 1200,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-25T10:00:00Z',
    updated_at: '2024-02-25T10:00:00Z',
    published_at: '2024-02-25T10:00:00Z',
    
    type: 'post',
    imageUrl: 'https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Top+Left',
    title: 'Top Left Square',
    upvotes: 120,
    downvotes: 6,
    superVotes: 25,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.75,
    recommendationReason: 'placeholder',
    
    setId: 'set_50',
    setPosition: 0,
  },
  {
    id: 'blank_50_post_2',
    user_id: 'd_blank_50',
    username: 'blank_designer_50',
    
    media_urls: ['https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Top+Right'],
    media_types: ['image'],
    caption: 'Top Right Square',
    thumbnail_url: 'https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Top+Right',
    
    outfit_tags: ['placeholder', 'square', 'top'],
    brand_tags: ['Blank Designer 5.0'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 115,
    comments_count: 12,
    shares_count: 7,
    saves_count: 23,
    views_count: 1150,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-25T11:00:00Z',
    updated_at: '2024-02-25T11:00:00Z',
    published_at: '2024-02-25T11:00:00Z',
    
    type: 'post',
    imageUrl: 'https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Top+Right',
    title: 'Top Right Square',
    upvotes: 115,
    downvotes: 5,
    superVotes: 23,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.73,
    recommendationReason: 'placeholder',
    
    setId: 'set_50',
    setPosition: 1,
  },
  {
    id: 'blank_50_post_3',
    user_id: 'd_blank_50',
    username: 'blank_designer_50',
    
    media_urls: ['https://via.placeholder.com/800x450/8B5CF6/FFFFFF?text=Wide+Video'],
    media_types: ['video'],
    caption: 'Wide Video Content',
    thumbnail_url: 'https://via.placeholder.com/800x450/8B5CF6/FFFFFF?text=Wide+Video',
    
    outfit_tags: ['placeholder', 'video', 'wide'],
    brand_tags: ['Blank Designer 5.0'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 180,
    comments_count: 25,
    shares_count: 15,
    saves_count: 40,
    views_count: 1800,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-25T12:00:00Z',
    updated_at: '2024-02-25T12:00:00Z',
    published_at: '2024-02-25T12:00:00Z',
    
    type: 'video',
    imageUrl: 'https://via.placeholder.com/800x450/8B5CF6/FFFFFF?text=Wide+Video',
    title: 'Wide Video Content',
    upvotes: 180,
    downvotes: 9,
    superVotes: 40,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.85,
    recommendationReason: 'placeholder',
    
    setId: 'set_50',
    setPosition: 2,
  },
  {
    id: 'blank_50_post_4',
    user_id: 'd_blank_50',
    username: 'blank_designer_50',
    
    media_urls: ['https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Bottom+Left'],
    media_types: ['image'],
    caption: 'Bottom Left Square',
    thumbnail_url: 'https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Bottom+Left',
    
    outfit_tags: ['placeholder', 'square', 'bottom'],
    brand_tags: ['Blank Designer 5.0'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 110,
    comments_count: 11,
    shares_count: 6,
    saves_count: 22,
    views_count: 1100,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-25T13:00:00Z',
    updated_at: '2024-02-25T13:00:00Z',
    published_at: '2024-02-25T13:00:00Z',
    
    type: 'post',
    imageUrl: 'https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Bottom+Left',
    title: 'Bottom Left Square',
    upvotes: 110,
    downvotes: 5,
    superVotes: 22,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.72,
    recommendationReason: 'placeholder',
    
    setId: 'set_50',
    setPosition: 3,
  },
  {
    id: 'blank_50_post_5',
    user_id: 'd_blank_50',
    username: 'blank_designer_50',
    
    media_urls: ['https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Bottom+Right'],
    media_types: ['image'],
    caption: 'Bottom Right Square',
    thumbnail_url: 'https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Bottom+Right',
    
    outfit_tags: ['placeholder', 'square', 'bottom'],
    brand_tags: ['Blank Designer 5.0'],
    style_category: 'minimalist',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 105,
    comments_count: 10,
    shares_count: 5,
    saves_count: 20,
    views_count: 1050,
    
    user_type: 'designer',
    is_verified: false,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-02-25T14:00:00Z',
    updated_at: '2024-02-25T14:00:00Z',
    published_at: '2024-02-25T14:00:00Z',
    
    type: 'post',
    imageUrl: 'https://via.placeholder.com/400x400/8B5CF6/FFFFFF?text=Bottom+Right',
    title: 'Bottom Right Square',
    upvotes: 105,
    downvotes: 4,
    superVotes: 20,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.71,
    recommendationReason: 'placeholder',
    
    setId: 'set_50',
    setPosition: 4,
  },

    // ============= SET 3w2m: Test Layout (Left Vertical + Right Top/Bottom Squares) =============
    {
      id: '3w2m_post_1',
      user_id: 'd_test_3w2m',
      username: 'test_3w2m_designer',
      
      media_urls: ['https://images.unsplash.com/photo-1566479179817-4b0a4a0a0a0a?w=182&h=323&fit=crop'],
      media_types: ['image'],
      caption: 'Left Vertical Postcard',
      thumbnail_url: 'https://images.unsplash.com/photo-1566479179817-4b0a4a0a0a0a?w=182&h=323&fit=crop',
    
    outfit_tags: ['test', '3w2m', 'layout'],
    brand_tags: ['Test Brand'],
    style_category: 'test',
    occasion: 'demo',
    season: 'all',
    
    likes_count: 1234,
    comments_count: 56,
    shares_count: 12,
    saves_count: 89,
    views_count: 5678,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-25T12:00:00Z',
    updated_at: '2024-01-25T12:00:00Z',
    published_at: '2024-01-25T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://via.placeholder.com/182x323/10B981/FFFFFF?text=Left+Vertical',
    title: 'Left Vertical Postcard',
    upvotes: 1234,
    downvotes: 23,
    superVotes: 89,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.85,
    recommendationReason: 'new_layout',
    
    setId: 'set_3w2m',
    setPosition: 0,
  },
    {
      id: '3w2m_post_2',
      user_id: 'd_test_3w2m',
      username: 'test_3w2m_designer',
      
      media_urls: ['https://images.unsplash.com/photo-1566479179818-4b0a4a0a0a0a?w=200&h=87&fit=crop'],
      media_types: ['image'],
      caption: 'Right Top Square',
      thumbnail_url: 'https://images.unsplash.com/photo-1566479179818-4b0a4a0a0a0a?w=200&h=87&fit=crop',
    
    outfit_tags: ['test', '3w2m', 'layout'],
    brand_tags: ['Test Brand'],
    style_category: 'test',
    occasion: 'demo',
    season: 'all',
    
    likes_count: 987,
    comments_count: 34,
    shares_count: 8,
    saves_count: 45,
    views_count: 3456,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-25T12:00:00Z',
    updated_at: '2024-01-25T12:00:00Z',
    published_at: '2024-01-25T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://via.placeholder.com/200x87/F59E0B/FFFFFF?text=Right+Top',
    title: 'Right Top Square',
    upvotes: 987,
    downvotes: 18,
    superVotes: 45,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.82,
    recommendationReason: 'new_layout',
    
    setId: 'set_3w2m',
    setPosition: 1,
  },
    {
      id: '3w2m_post_3',
      user_id: 'd_test_3w2m',
      username: 'test_3w2m_designer',
      
      media_urls: ['https://images.unsplash.com/photo-1566479179819-4b0a4a0a0a0a?w=200&h=87&fit=crop'],
      media_types: ['image'],
      caption: 'Right Bottom Square',
      thumbnail_url: 'https://images.unsplash.com/photo-1566479179819-4b0a4a0a0a0a?w=200&h=87&fit=crop',
    
    outfit_tags: ['test', '3w2m', 'layout'],
    brand_tags: ['Test Brand'],
    style_category: 'test',
    occasion: 'demo',
    season: 'all',
    
    likes_count: 765,
    comments_count: 21,
    shares_count: 5,
    saves_count: 32,
    views_count: 2345,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-25T12:00:00Z',
    updated_at: '2024-01-25T12:00:00Z',
    published_at: '2024-01-25T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://via.placeholder.com/200x87/EF4444/FFFFFF?text=Right+Bottom',
    title: 'Right Bottom Square',
    upvotes: 765,
    downvotes: 14,
    superVotes: 32,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.79,
    recommendationReason: 'new_layout',
    
    setId: 'set_3w2m',
    setPosition: 2,
  },

  // ============= ADDITIONAL ITEMS (Not shown in search grid, but available in detailed view) =============
  // Luna's additional items
  {
    id: 'luna_post_5',
    user_id: 'd_vintage_luna',
    username: 'vintage_luna',
    
    media_urls: ['https://images.pexels.com/photos/6109621/pexels-photo-6109621.jpeg'],
    media_types: ['image'],
    caption: 'Stylish Sunglasses Car Vibes',
    thumbnail_url: 'https://images.pexels.com/photos/6109621/pexels-photo-6109621.jpeg',
    
    outfit_tags: ['stylish', 'sunglasses', 'car'],
    brand_tags: ['Luna Vintage'],
    style_category: 'vintage',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 1150,
    comments_count: 134,
    shares_count: 56,
    saves_count: 172,
    views_count: 11500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-29T16:00:00Z',
    updated_at: '2024-01-29T16:00:00Z',
    published_at: '2024-01-29T16:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/6109621/pexels-photo-6109621.jpeg',
    title: 'Stylish Sunglasses Car Vibes',
    upvotes: 1150,
    downvotes: 23,
    superVotes: 172,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.85,
    recommendationReason: 'for_you',
    
    setId: 'set_luna_extra',
    setPosition: 0,
  },
  {
    id: 'luna_post_6',
    user_id: 'd_vintage_luna',
    username: 'vintage_luna',
    
    media_urls: ['https://images.pexels.com/photos/7235603/pexels-photo-7235603.jpeg'],
    media_types: ['image'],
    caption: 'Vintage Fashion Collection',
    thumbnail_url: 'https://images.pexels.com/photos/7235603/pexels-photo-7235603.jpeg',
    
    outfit_tags: ['vintage', 'fashion', 'collection'],
    brand_tags: ['Luna Vintage'],
    style_category: 'vintage',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 1080,
    comments_count: 128,
    shares_count: 54,
    saves_count: 162,
    views_count: 10800,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-30T18:00:00Z',
    updated_at: '2024-01-30T18:00:00Z',
    published_at: '2024-01-30T18:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/7235603/pexels-photo-7235603.jpeg',
    title: 'Vintage Fashion Collection',
    upvotes: 1080,
    downvotes: 22,
    superVotes: 162,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.84,
    recommendationReason: 'for_you',
    
    setId: 'set_luna_extra',
    setPosition: 1,
  },
  {
    id: 'luna_post_7',
    user_id: 'd_vintage_luna',
    username: 'vintage_luna',
    
    media_urls: ['https://images.pexels.com/photos/6109617/pexels-photo-6109617.jpeg'],
    media_types: ['image'],
    caption: 'Red Frame Sunglasses Chic',
    thumbnail_url: 'https://images.pexels.com/photos/6109617/pexels-photo-6109617.jpeg',
    
    outfit_tags: ['vintage', 'sunglasses', 'chic'],
    brand_tags: ['Luna Vintage'],
    style_category: 'vintage',
    occasion: 'casual',
    season: 'all',
    
    likes_count: 1220,
    comments_count: 145,
    shares_count: 61,
    saves_count: 183,
    views_count: 12200,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-31T20:00:00Z',
    updated_at: '2024-01-31T20:00:00Z',
    published_at: '2024-01-31T20:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/6109617/pexels-photo-6109617.jpeg',
    title: 'Red Frame Sunglasses Chic',
    upvotes: 1220,
    downvotes: 24,
    superVotes: 183,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.86,
    recommendationReason: 'for_you',
    
    setId: 'set_luna_extra',
    setPosition: 2,
  },

  // Elena's additional items
  {
    id: 'elena_post_4',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://images.pexels.com/photos/4646952/pexels-photo-4646952.jpeg'],
    media_types: ['image'],
    caption: 'Two Women Sitting in Armchair',
    thumbnail_url: 'https://images.pexels.com/photos/4646952/pexels-photo-4646952.jpeg',
    
    outfit_tags: ['elegant', 'sitting', 'armchair'],
    brand_tags: ['Elena Couture'],
    style_category: 'elegant styling',
    occasion: 'casual elegant',
    season: 'all',
    
    likes_count: 2500,
    comments_count: 300,
    shares_count: 125,
    saves_count: 375,
    views_count: 25000,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-25T10:00:00Z',
    updated_at: '2024-01-25T10:00:00Z',
    published_at: '2024-01-25T10:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/4646952/pexels-photo-4646952.jpeg',
    title: 'Two Women Sitting in Armchair',
    upvotes: 2500,
    downvotes: 75,
    superVotes: 375,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.95,
    recommendationReason: 'must_have',
    
    setId: 'set_elena_extra',
    setPosition: 0,
  },
  {
    id: 'elena_post_5',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://images.pexels.com/photos/6217816/pexels-photo-6217816.jpeg'],
    media_types: ['image'],
    caption: 'Elegant Portrait Session',
    thumbnail_url: 'https://images.pexels.com/photos/6217816/pexels-photo-6217816.jpeg',
    
    outfit_tags: ['elegant', 'portrait', 'professional'],
    brand_tags: ['Elena Couture'],
    style_category: 'elegant styling',
    occasion: 'professional',
    season: 'all',
    
    likes_count: 2200,
    comments_count: 265,
    shares_count: 110,
    saves_count: 330,
    views_count: 22000,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-26T12:00:00Z',
    updated_at: '2024-01-26T12:00:00Z',
    published_at: '2024-01-26T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/6217816/pexels-photo-6217816.jpeg',
    title: 'Elegant Portrait Session',
    upvotes: 2200,
    downvotes: 66,
    superVotes: 330,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.94,
    recommendationReason: 'trending',
    
    setId: 'set_elena_extra',
    setPosition: 1,
  },
  {
    id: 'elena_post_6',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://images.pexels.com/photos/6894177/pexels-photo-6894177.jpeg'],
    media_types: ['image'],
    caption: 'Autumn Fashion Portrait',
    thumbnail_url: 'https://images.pexels.com/photos/6894177/pexels-photo-6894177.jpeg',
    
    outfit_tags: ['autumn', 'fashion', 'portrait'],
    brand_tags: ['Elena Couture'],
    style_category: 'autumn styling',
    occasion: 'casual elegant',
    season: 'autumn',
    
    likes_count: 1950,
    comments_count: 234,
    shares_count: 98,
    saves_count: 293,
    views_count: 19500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-27T14:00:00Z',
    updated_at: '2024-01-27T14:00:00Z',
    published_at: '2024-01-27T14:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/6894177/pexels-photo-6894177.jpeg',
    title: 'Autumn Fashion Portrait',
    upvotes: 1950,
    downvotes: 59,
    superVotes: 293,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.92,
    recommendationReason: 'for_you',
    
    setId: 'set_elena_extra',
    setPosition: 2,
  },
  {
    id: 'elena_post_7',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://images.pexels.com/photos/4646959/pexels-photo-4646959.jpeg'],
    media_types: ['image'],
    caption: 'Elegant Style Session',
    thumbnail_url: 'https://images.pexels.com/photos/4646959/pexels-photo-4646959.jpeg',
    
    outfit_tags: ['elegant', 'style', 'session'],
    brand_tags: ['Elena Couture'],
    style_category: 'elegant styling',
    occasion: 'casual elegant',
    season: 'all',
    
    likes_count: 1800,
    comments_count: 216,
    shares_count: 90,
    saves_count: 270,
    views_count: 18000,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-28T16:00:00Z',
    updated_at: '2024-01-28T16:00:00Z',
    published_at: '2024-01-28T16:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/4646959/pexels-photo-4646959.jpeg',
    title: 'Elegant Style Session',
    upvotes: 1800,
    downvotes: 54,
    superVotes: 270,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.90,
    recommendationReason: 'for_you',
    
    setId: 'set_elena_extra',
    setPosition: 3,
  },
  {
    id: 'elena_post_8',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://images.pexels.com/photos/4646907/pexels-photo-4646907.jpeg'],
    media_types: ['image'],
    caption: 'Professional Portrait Style',
    thumbnail_url: 'https://images.pexels.com/photos/4646907/pexels-photo-4646907.jpeg',
    
    outfit_tags: ['professional', 'portrait', 'style'],
    brand_tags: ['Elena Couture'],
    style_category: 'professional styling',
    occasion: 'professional',
    season: 'all',
    
    likes_count: 1750,
    comments_count: 210,
    shares_count: 88,
    saves_count: 263,
    views_count: 17500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-29T18:00:00Z',
    updated_at: '2024-01-29T18:00:00Z',
    published_at: '2024-01-29T18:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/4646907/pexels-photo-4646907.jpeg',
    title: 'Professional Portrait Style',
    upvotes: 1750,
    downvotes: 53,
    superVotes: 263,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.91,
    recommendationReason: 'trending',
    
    setId: 'set_elena_extra',
    setPosition: 4,
  },
  {
    id: 'elena_post_9',
    user_id: 'd_couture_elena',
    username: 'couture_elena',
    
    media_urls: ['https://images.pexels.com/photos/33401715/pexels-photo-33401715.jpeg'],
    media_types: ['image'],
    caption: 'Confident Woman in Oversized Blazer',
    thumbnail_url: 'https://images.pexels.com/photos/33401715/pexels-photo-33401715.jpeg',
    
    outfit_tags: ['confident', 'oversized blazer', 'professional'],
    brand_tags: ['Elena Couture'],
    style_category: 'professional styling',
    occasion: 'business',
    season: 'all',
    
    likes_count: 2100,
    comments_count: 252,
    shares_count: 105,
    saves_count: 315,
    views_count: 21000,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-30T20:00:00Z',
    updated_at: '2024-01-30T20:00:00Z',
    published_at: '2024-01-30T20:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.pexels.com/photos/33401715/pexels-photo-33401715.jpeg',
    title: 'Confident Woman in Oversized Blazer',
    upvotes: 2100,
    downvotes: 63,
    superVotes: 315,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.93,
    recommendationReason: 'must_have',
    
    setId: 'set_elena_extra',
    setPosition: 5,
  },

  // Marco's additional items - REMOVED DUPLICATE (photo-1591047139829)

  // Zara's additional items
  {
    id: 'zara_post_4',
    user_id: 'd_avant_garde_zara',
    username: 'avant_garde_zara',
    
    media_urls: ['https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop'],
    media_types: ['image'],
    caption: 'Experimental Fashion Design',
    thumbnail_url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
    
    outfit_tags: ['experimental', 'avant-garde', 'artistic'],
    brand_tags: ['Zara Avant'],
    style_category: 'experimental',
    occasion: 'artistic',
    season: 'all',
    
    likes_count: 1750,
    comments_count: 210,
    shares_count: 88,
    saves_count: 263,
    views_count: 17500,
    
    user_type: 'designer',
    is_verified: true,
    
    visibility: 'public',
    comments_enabled: true,
    
    created_at: '2024-01-15T12:00:00Z',
    updated_at: '2024-01-15T12:00:00Z',
    published_at: '2024-01-15T12:00:00Z',
    
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
    title: 'Experimental Fashion Design',
    upvotes: 1750,
    downvotes: 35,
    superVotes: 263,
    isLiked: false,
    isDisliked: false,
    recommendationScore: 0.91,
    recommendationReason: 'trending',
    
    setId: 'set_zara_extra',
    setPosition: 0,
  },
];

// ============= VALIDATION LOGIC =============
export const validateSetIntegrity = (items: SearchFeedItem[]): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  const setGroups = new Map<string, SearchFeedItem[]>();
  items.forEach(item => {
    if (item.setId) {
      if (!setGroups.has(item.setId)) {
        setGroups.set(item.setId, []);
      }
      setGroups.get(item.setId)!.push(item);
    }
  });
  
  setGroups.forEach((setItems, setId) => {
    const designers = new Set<string>();
    setItems.forEach(item => {
      if (item.user_id) {
        designers.add(item.user_id);
      }
    });
    
    if (designers.size > 1) {
      const designerList = Array.from(designers).join(', ');
      errors.push(`❌ Set ${setId} contains multiple designers: ${designerList}`);
    } else if (designers.size === 1) {
      console.log(`✅ Set ${setId} is clean: ${Array.from(designers)[0]} (${setItems.length} items)`);
    }
  });
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Designer-to-Set mapping for validation
export const DESIGNER_SET_MAPPING = {
  'd_vintage_luna': ['set_31', 'set_luna_extra'],
  'd_couture_elena': ['set_32', 'set_elena_extra'], 
  'd_atelier_marco': ['set_33'],
  'd_avant_garde_zara': ['set_34', 'set_zara_extra'],
  'd_party_celebration': ['set_41'],
  'd_neon_nights': ['set_42'],
  'd_disco_glam': ['set_43'],
  'd_rave_ready': ['set_44'],
  'd_minimalist_zen': ['set_50'],
  'd_blank_301': ['set_301wmc'],
  'd_blank_302': ['set_302wmc'],
  'd_test_3w2m': ['set_3w2m'],
} as const;

export const validateDesignerSetAssignment = (items: SearchFeedItem[]): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  items.forEach(item => {
    if (item.user_id && item.setId) {
      const allowedSets = DESIGNER_SET_MAPPING[item.user_id as keyof typeof DESIGNER_SET_MAPPING];
      if (allowedSets && !allowedSets.includes(item.setId as any)) {
        errors.push(`❌ Designer ${item.user_id} found in wrong set ${item.setId}. Allowed sets: ${allowedSets.join(', ')}`);
      }
    }
  });
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Run validation on the hardcoded postcards
const setIntegrityResult = validateSetIntegrity(HARDCODED_POSTCARDS);
const designerAssignmentResult = validateDesignerSetAssignment(HARDCODED_POSTCARDS);

if (!setIntegrityResult.isValid) {
  console.error('🚨 SET INTEGRITY ERRORS:', setIntegrityResult.errors);
}

if (!designerAssignmentResult.isValid) {
  console.error('🚨 DESIGNER ASSIGNMENT ERRORS:', designerAssignmentResult.errors);
}

if (setIntegrityResult.isValid && designerAssignmentResult.isValid) {
  console.log('✅ ALL SETS VALIDATED: No cross-designer contamination detected!');
}

// Utility function to get ALL items from the same designer (not just same set)
export const getAllDesignerItems = (postcardId: string, items?: SearchFeedItem[]) => {
  // Use full dataset including extras for detailed view
  const allItems = items || getAllItemsIncludingExtras();
  
  const postcard = allItems.find(item => item.id === postcardId);
  if (!postcard) {
    return null;
  }
  
  const designerId = postcard.user_id || postcard.username;
  const designerName = postcard.username;
  
  if (!designerId) {
    return null;
  }
  
  // Find ALL items from the same designer (all sets including extras)
  const designerItems = allItems.filter(item => {
    const itemDesignerId = item.user_id || item.username;
    return itemDesignerId === designerId && item.id !== postcardId;
  });
  
  designerItems.sort((a, b) => {
    if (a.setId && b.setId && a.setId !== b.setId) {
      return a.setId.localeCompare(b.setId);
    }
    if (a.setId === b.setId) {
      return (a.setPosition || 0) - (b.setPosition || 0);
    }
    if (a.created_at && b.created_at) {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    return 0;
  });
  
  console.log(`🎯 Found ALL items for designer ${designerName}: ${designerItems.length} total items (including extras)`);
  
  return {
    designerId,
    designerName,
    totalItems: designerItems.length,
    items: designerItems
  };
};

// Use hardcoded postcards directly
export const getAllSearchFeedItems = (): SearchFeedItem[] => {
  // For search grid: Show vintage sets (3.1-3.4), party sets (4.1-4.4), new layout sets (3.01wmc-3.02wmc), Set 5.0, and Set 3w2m
  const searchGridItems = HARDCODED_POSTCARDS.filter(item => 
    item.setId === 'set_31' || 
    item.setId === 'set_32' || 
    item.setId === 'set_33' || 
    item.setId === 'set_34' ||
    item.setId === 'set_41' ||
    item.setId === 'set_42' ||
    item.setId === 'set_43' ||
    item.setId === 'set_44' ||
    item.setId === 'set_301wmc' ||
    item.setId === 'set_302wmc' ||
    item.setId === 'set_50' ||
    item.setId === 'set_3w2m'
  );
  
  console.log(`📦 SEARCH GRID ITEMS: ${searchGridItems.length} postcards`);
  console.log(`🎯 Vintage Sets: Luna (set_31), Elena (set_32), Marco (set_33), Zara (set_34)`);
  console.log(`🎉 Party Sets: Sparkle & Fizz (set_41), Bubbly Chic (set_42), Midnight Muse (set_43), Confetti Couture (set_44)`);
  console.log(`🆕 New Layout Sets: Blank 3.01wmc (set_301wmc), Blank 3.02wmc (set_302wmc)`);
  console.log(`🟣 Set 5.0: Blank Designer 5.0 (set_50)`);
  console.log(`🔥 Set 3w2m: Test Layout (set_3w2m) - Left Vertical + Right Top/Bottom Squares`);
  console.log(`✅ Alternating layout structure ready: 3.1 → 4.1 → 3.01wmc → 5.0 → Theme Strip → 3w2m → Collection → 3.2 → 4.2 → 3.02wmc → etc.`);
  
  return searchGridItems;
};

// Get ALL items including extra items (for detailed view carousels)
export const getAllItemsIncludingExtras = (): SearchFeedItem[] => {
  console.log(`📦 ALL ITEMS INCLUDING EXTRAS: ${HARDCODED_POSTCARDS.length} total postcards`);
  return HARDCODED_POSTCARDS;
};

// Filter functions for search
export const filterSearchItems = (items: SearchFeedItem[], searchTerm: string = '', category: string = '', filters: any = {}) => {
  console.log(`🔍 Filtering ${items.length} items with search: "${searchTerm}", category: "${category}"`);
  
  if (!searchTerm && !category && Object.keys(filters).length === 0) {
    console.log(`📋 No filters applied, returning all ${items.length} items`);
    return items;
  }
  
  let filtered = items;
  
  // Apply search term filter
  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(item =>
      item.caption.toLowerCase().includes(term) ||
      item.title.toLowerCase().includes(term) ||
      item.username.toLowerCase().includes(term) ||
      item.outfit_tags.some(tag => tag.toLowerCase().includes(term)) ||
      item.brand_tags.some(tag => tag.toLowerCase().includes(term))
    );
  }
  
  console.log(`🎯 Filtered results: ${filtered.length} items`);
  return filtered;
};

export const getMustHaveItems = (items: SearchFeedItem[]) => {
  return items.filter(item => item.recommendationReason === 'must_have');
};

export const getPersonalizedFeed = (sessionId?: string): SearchFeedItem[] => {
  // Return all items as personalized feed for discovery mode
  const items = getAllSearchFeedItems();
  console.log(`🎯 Personalized feed loaded: ${items.length} items`);
  return items;
};

// Placeholder functions for set finding
export const findPostcardSet = (postcardId: string, items: SearchFeedItem[]) => {
  const postcard = items.find(item => item.id === postcardId);
  if (!postcard) return null;
  
  return {
    setId: postcard.setId,
    items: items.filter(item => item.setId === postcard.setId)
  };
};

export const getCreatorSetInfo = (postcardId: string, items: SearchFeedItem[]) => {
  return findPostcardSet(postcardId, items);
};