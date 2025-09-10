// Mock search data for Pinterest-style feed
// 90 designer posts + 30 user posts = 120 total items

interface SearchFeedItem {
  id: string;
  type: 'post' | 'product';
  imageUrl: string;
  title?: string;
  brand?: string;
  price?: number;
  likes: number;
  superVotes: number;
  isLiked: boolean;
  category: string;
  style: string;
  colors: string[];
  recommendationScore?: number;
  recommendationReason?: string;
  userId: string;
  username: string;
  isDesigner: boolean;
}

// Fashion categories and styles for variety
const categories = [
  'dresses', 'tops', 'bottoms', 'outerwear', 'shoes', 'accessories', 
  'bags', 'jewelry', 'swimwear', 'activewear', 'formal', 'casual'
];

const styles = [
  'minimalist', 'bohemian', 'vintage', 'modern', 'classic', 'edgy',
  'romantic', 'streetwear', 'preppy', 'gothic', 'kawaii', 'grunge',
  'sustainable', 'luxury', 'avant-garde', 'futuristic'
];

const colors = [
  ['black', 'white'], ['navy', 'cream'], ['burgundy', 'gold'], 
  ['emerald', 'silver'], ['blush', 'rose'], ['camel', 'brown'],
  ['denim', 'white'], ['coral', 'peach'], ['sage', 'olive'],
  ['lavender', 'purple'], ['mustard', 'yellow'], ['teal', 'aqua']
];

// High-quality fashion images from Unsplash and Pexels
const fashionImages = [
  // Unsplash Fashion Collection
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1489980557514-251d61e3eeb6?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1571945153237-4929e783af4a?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1581044777550-4cfa60707c03?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1582142306909-195724d33ffc?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1600003014755-ba31aa59c4b6?w=400&h=600&fit=crop',
  
  // Pexels Fashion Collection
  'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/3755706/pexels-photo-3755706.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/3394658/pexels-photo-3394658.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/1381553/pexels-photo-1381553.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/2613260/pexels-photo-2613260.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/3651597/pexels-photo-3651597.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/2100063/pexels-photo-2100063.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/3394651/pexels-photo-3394651.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/3755706/pexels-photo-3755706.jpeg?w=400&h=600&fit=crop',
  'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?w=400&h=600&fit=crop',
  
  // Additional high-quality fashion images
  'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1544957992-20349e4a8d0a?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1566479179817-c0c4c2c8b4c5?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1567401893414-76b7b1e5a7a5?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=400&h=600&fit=crop',
  'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
];

// Designer usernames from mockStoryData
const designerUsernames = [
  'couture_elena', 'atelier_marco', 'avant_garde_zara', 'luxe_alessandro', 'minimalist_yuki',
  'futuristic_nova', 'romantic_celeste', 'edgy_phoenix', 'sustainable_iris', 'haute_couture_max'
];

// User usernames from mockStoryData  
const userUsernames = [
  'fashionista_emma', 'style_maven', 'trendy_alex', 'chic_sophia', 'urban_maya',
  'boho_luna', 'minimal_kai', 'vintage_rose', 'edgy_zoe', 'classic_james'
];

// Generate designer posts (90 posts)
const generateDesignerPosts = (): SearchFeedItem[] => {
  const posts: SearchFeedItem[] = [];
  
  for (let i = 0; i < 90; i++) {
    const designerIndex = i % designerUsernames.length;
    const username = designerUsernames[designerIndex];
    const imageIndex = i % fashionImages.length;
    const categoryIndex = i % categories.length;
    const styleIndex = i % styles.length;
    const colorIndex = i % colors.length;
    
    // Higher engagement for designer posts
    const likes = Math.floor(Math.random() * 800) + 200; // 200-1000 likes
    const superVotes = Math.floor(Math.random() * 50) + 10; // 10-60 super votes
    
    posts.push({
      id: `designer_search_${i + 1}`,
      type: 'post',
      imageUrl: fashionImages[imageIndex],
      title: generateDesignerTitle(categories[categoryIndex], styles[styleIndex]),
      likes,
      superVotes,
      isLiked: Math.random() < 0.3,
      category: categories[categoryIndex],
      style: styles[styleIndex],
      colors: colors[colorIndex],
      recommendationScore: Math.random() * 0.4 + 0.6, // 0.6-1.0 for designers
      recommendationReason: Math.random() < 0.3 ? 'must_have' : 'trending',
      userId: `d_${username}`,
      username,
      isDesigner: true,
    });
  }
  
  return posts;
};

// Generate user posts (30 posts)
const generateUserPosts = (): SearchFeedItem[] => {
  const posts: SearchFeedItem[] = [];
  
  for (let i = 0; i < 30; i++) {
    const userIndex = i % userUsernames.length;
    const username = userUsernames[userIndex];
    const imageIndex = (i + 90) % fashionImages.length; // Offset to use different images
    const categoryIndex = i % categories.length;
    const styleIndex = i % styles.length;
    const colorIndex = i % colors.length;
    
    // Lower engagement for user posts
    const likes = Math.floor(Math.random() * 300) + 50; // 50-350 likes
    const superVotes = Math.floor(Math.random() * 15) + 2; // 2-17 super votes
    
    posts.push({
      id: `user_search_${i + 1}`,
      type: 'post',
      imageUrl: fashionImages[imageIndex],
      title: generateUserTitle(categories[categoryIndex], styles[styleIndex]),
      likes,
      superVotes,
      isLiked: Math.random() < 0.4,
      category: categories[categoryIndex],
      style: styles[styleIndex],
      colors: colors[colorIndex],
      recommendationScore: Math.random() * 0.4 + 0.2, // 0.2-0.6 for users
      recommendationReason: Math.random() < 0.1 ? 'must_have' : 'for_you',
      userId: `u_${username}`,
      username,
      isDesigner: false,
    });
  }
  
  return posts;
};

// Generate designer-style titles
const generateDesignerTitle = (category: string, style: string): string => {
  const designerTitles = [
    `Exclusive ${style} ${category} from our latest collection`,
    `Handcrafted ${category} featuring ${style} design elements`,
    `Limited edition ${style} ${category} - only 50 pieces made`,
    `Sustainable ${category} with ${style} aesthetic`,
    `Couture ${category} inspired by ${style} movement`,
    `Artisan-made ${category} with ${style} influences`,
    `Designer ${category} showcasing ${style} craftsmanship`,
    `Premium ${style} ${category} from our atelier`,
    `Bespoke ${category} with ${style} detailing`,
    `Luxury ${style} ${category} - made to order`,
  ];
  
  return designerTitles[Math.floor(Math.random() * designerTitles.length)];
};

// Generate user-style titles
const generateUserTitle = (category: string, style: string): string => {
  const userTitles = [
    `My new favorite ${style} ${category}! 😍`,
    `Thrifted this amazing ${category} - so ${style}!`,
    `Perfect ${category} for a ${style} vibe ✨`,
    `Found this ${style} ${category} on sale!`,
    `Styling my ${category} for a ${style} look`,
    `This ${category} makes me feel so ${style}`,
    `Weekend outfit: ${style} ${category}`,
    `Can't get enough of this ${style} ${category}`,
    `Obsessed with this ${category} - very ${style}`,
    `New ${category} haul - loving the ${style} trend!`,
  ];
  
  return userTitles[Math.floor(Math.random() * userTitles.length)];
};

// Combine all search feed items
export const getAllSearchFeedItems = (): SearchFeedItem[] => {
  const designerPosts = generateDesignerPosts();
  const userPosts = generateUserPosts();
  
  // Shuffle the combined array for variety
  const allPosts = [...designerPosts, ...userPosts];
  return allPosts.sort(() => Math.random() - 0.5);
};

// Filter functions for search
export const filterSearchItems = (
  items: SearchFeedItem[], 
  query: string = '', 
  filters: Record<string, any> = {}
): SearchFeedItem[] => {
  let filtered = items;
  
  // Text search
  if (query.trim()) {
    const searchTerm = query.toLowerCase();
    filtered = filtered.filter(item => 
      item.title?.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm) ||
      item.style.toLowerCase().includes(searchTerm) ||
      item.username.toLowerCase().includes(searchTerm) ||
      item.colors.some(color => color.toLowerCase().includes(searchTerm))
    );
  }
  
  // Category filter
  if (filters.category) {
    filtered = filtered.filter(item => item.category === filters.category);
  }
  
  // Style filter
  if (filters.style) {
    filtered = filtered.filter(item => item.style === filters.style);
  }
  
  // Designer filter
  if (filters.isDesigner !== undefined) {
    filtered = filtered.filter(item => item.isDesigner === filters.isDesigner);
  }
  
  // Must-have filter
  if (filters.mustHave) {
    filtered = filtered.filter(item => item.recommendationReason === 'must_have');
  }
  
  return filtered;
};

// Get trending/must-have items
export const getMustHaveItems = (limit: number = 20): SearchFeedItem[] => {
  const allItems = getAllSearchFeedItems();
  return allItems
    .filter(item => item.recommendationReason === 'must_have')
    .sort((a, b) => (b.superVotes + b.likes) - (a.superVotes + a.likes))
    .slice(0, limit);
};

// Get personalized feed (mock implementation)
export const getPersonalizedFeed = (userId: string, limit: number = 20): SearchFeedItem[] => {
  const allItems = getAllSearchFeedItems();
  // Mock personalization - mix of high engagement and variety
  return allItems
    .sort((a, b) => {
      // Combine engagement score with randomness for variety
      const aScore = (a.likes + a.superVotes * 3) * Math.random();
      const bScore = (b.likes + b.superVotes * 3) * Math.random();
      return bScore - aScore;
    })
    .slice(0, limit);
};

export type { SearchFeedItem };
