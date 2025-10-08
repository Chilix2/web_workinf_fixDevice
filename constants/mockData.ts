export interface Post {
  id: string;
  userId: string;
  username: string;
  avatar: string;
  imageUrl: string;
  caption: string;
  upvotes: number;
  downvotes: number;
  commentCount: number;
  shares: number;
  createdAt: string;
  isMustHave: boolean;
  isStory: boolean;
  isLiked: boolean;
  isDisliked: boolean;
  isSuperVoted?: boolean;
  moqStatus?: string;
  tags?: string[];
  mediaType?: 'image' | 'video';
  pexelsVideoId?: number; // For Pexels video integration
}

export interface Comment {
  id: string;
  username: string;
  avatar: string;
  text: string;
  createdAt: string;
  upvotes: number;
  downvotes: number;
}

export interface User {
  id: string;
  username: string;
  avatar: string;
  name: string; // Brand display name (what users see)
  realName?: string; // Real name (backend only for designers)
  bio: string;
  quote: string;
  followerCount: number;
  followingCount: number;
  postCount: number;
  dcPoints: number;
  isDesigner: boolean;
  impressions: number;
  isAd: boolean;
  isCurrentUser: boolean;
  isCloseFriend?: boolean;
  specialty?: string;
  postsCount?: number;
  dresscode?: string;
}

const rawPosts: Post[] = [
  {
    id: '1',
    userId: 'u_fashionista_emma',
    username: 'fashionista_emma',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Perfect autumn vibes with this cozy oversized sweater! 🍂 The color is everything and the fit is so comfortable. Definitely a must-have for the season!',
    upvotes: 234,
    downvotes: 12,
    commentCount: 45,
    shares: 18,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['sweater', 'autumn', 'cozy']
  },
  {
    id: '2',
    userId: 'u_style_maven',
    username: 'style_maven',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Loving this minimalist approach to street style. Sometimes less really is more ✨',
    upvotes: 189,
    downvotes: 8,
    commentCount: 32,
    shares: 12,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'limited',
    tags: ['minimalist', 'street']
  },
  {
    id: '3',
    userId: 'u_trendy_alex',
    username: 'trendy_alex',
    avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'pexels:5585950', // NEW VIDEO: Woman fitting clothes in front of mirror
    caption: 'Finding the perfect fit ✨👗 Mirror moments that matter - when you know you found THE outfit! 💫 #PerfectFit #MirrorMoment #FashionVibes #StyleCheck',
    pexelsVideoId: 5585950, // Video by Polina Tankilevitch - fashion fitting scene
    upvotes: 312,
    downvotes: 15,
    commentCount: 67,
    shares: 25,
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['fitting', 'mirror', 'fashion', 'style'],
    mediaType: 'video'
  },
  {
    id: '4',
    userId: 'u_chic_sophia',
    username: 'chic_sophia',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Casual Friday never looked so good! This combo is my go-to for comfort and style 👔',
    upvotes: 156,
    downvotes: 6,
    commentCount: 28,
    shares: 9,
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['casual', 'friday', 'comfort']
  },
  {
    id: '5',
    userId: 'u_urban_maya',
    username: 'boho_belle',
    avatar: 'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Boho vibes all day! This flowy dress is perfect for summer festivals 🌸',
    upvotes: 278,
    downvotes: 9,
    commentCount: 41,
    shares: 16,
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'limited',
    tags: ['boho', 'summer', 'festival']
  },
  {
    id: '6',
    userId: 'u_trendy_alex',
    username: 'trendy_alex',
    avatar: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Street style goals achieved! This oversized blazer trend is everything 🔥',
    upvotes: 445,
    downvotes: 18,
    commentCount: 73,
    shares: 31,
    createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['street-style', 'blazer', 'trendy']
  },
  {
    id: '7',
    userId: 'u_minimal_kai',
    username: 'vintage_vibes',
    avatar: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Vintage finds are the best! This 90s inspired look is making a comeback 📺',
    upvotes: 198,
    downvotes: 7,
    commentCount: 35,
    shares: 14,
    createdAt: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['vintage', '90s', 'retro']
  },
  {
    id: '8',
    userId: 'd_couture_elena',
    username: 'street_style_sam',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Urban exploration with style! This city look is perfect for adventures 🏙️',
    upvotes: 267,
    downvotes: 11,
    commentCount: 48,
    shares: 19,
    createdAt: new Date(Date.now() - 1000 * 60 * 480).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['urban', 'city', 'adventure']
  },
  {
    id: '9',
    userId: 'd_atelier_marco',
    username: 'elegant_sophia',
    avatar: 'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Elegance never goes out of style! This evening look is timeless ✨',
    upvotes: 389,
    downvotes: 14,
    commentCount: 62,
    shares: 27,
    createdAt: new Date(Date.now() - 1000 * 60 * 540).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'limited',
    tags: ['elegant', 'evening', 'timeless']
  },
  {
    id: '10',
    userId: 'd_couture_elena',
    username: 'color_pop_maya',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Color blocking is my jam! This vibrant combo is pure happiness 🌈',
    upvotes: 334,
    downvotes: 13,
    commentCount: 56,
    shares: 22,
    createdAt: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['color-blocking', 'vibrant', 'happy']
  },
  {
    id: '11',
    userId: 'd_atelier_marco',
    username: 'sustainable_sara',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Sustainable fashion is the future! This eco-friendly outfit proves style meets conscience 🌱',
    upvotes: 412,
    downvotes: 16,
    commentCount: 68,
    shares: 29,
    createdAt: new Date(Date.now() - 1000 * 60 * 660).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['sustainable', 'eco-friendly', 'future']
  },
  {
    id: '12',
    userId: 'd_avant_garde_zara',
    username: 'tech_wear_tom',
    avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Tech wear meets street style! This futuristic look is ahead of its time 🚀',
    upvotes: 298,
    downvotes: 10,
    commentCount: 51,
    shares: 20,
    createdAt: new Date(Date.now() - 1000 * 60 * 720).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'limited',
    tags: ['tech-wear', 'futuristic', 'street']
  },
  {
    id: '13',
    userId: 'user1',
    username: 'luxury_luna',
    avatar: 'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
            imageUrl: 'https://images.pexels.com/photos/1462637/pexels-photo-1462637.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Luxury doesn\'t have to be loud! This sophisticated look speaks volumes 💎',
    upvotes: 523,
    downvotes: 19,
    commentCount: 89,
    shares: 38,
    createdAt: new Date(Date.now() - 1000 * 60 * 780).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'limited',
    tags: ['luxury', 'sophisticated', 'elegant']
  },
  {
    id: '14',
    userId: 'user1',
    username: 'avant_garde_aria',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Pushing fashion boundaries! This avant-garde piece is pure art 🎨',
    upvotes: 456,
    downvotes: 17,
    commentCount: 74,
    shares: 32,
    createdAt: new Date(Date.now() - 1000 * 60 * 840).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['avant-garde', 'art', 'boundary-pushing']
  },
  {
    id: '15',
    userId: 'user1',
    username: 'athletic_ace',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Athleisure that actually looks good! This sporty chic combo is perfect for any occasion 🏃‍♀️',
    upvotes: 378,
    downvotes: 12,
    commentCount: 63,
    shares: 25,
    createdAt: new Date(Date.now() - 1000 * 60 * 900).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['athleisure', 'sporty', 'chic']
  },
  // 10 Designer Posts
  {
    id: '16',
    userId: 'd_couture_elena',
    username: 'couture_elena',
    avatar: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
    caption: 'Unveiling my latest couture collection ✨ Each piece tells a story of elegance and craftsmanship. What do you think of this hand-embroidered masterpiece?',
    upvotes: 892,
    downvotes: 23,
    commentCount: 156,
    shares: 78,
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'limited',
    tags: ['couture', 'handmade', 'luxury']
  },
  {
    id: '17',
    userId: 'd_atelier_marco',
    username: 'atelier_marco',
    avatar: 'https://images.pexels.com/photos/1680172/pexels-photo-1680172.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=600&fit=crop',
    caption: 'Sustainable fashion meets modern design 🌱 This organic cotton blazer represents the future of conscious fashion. Style without compromise!',
    upvotes: 634,
    downvotes: 18,
    commentCount: 89,
    shares: 45,
    createdAt: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['sustainable', 'organic', 'blazer']
  },
  {
    id: '18',
    userId: 'd_avant_garde_zara',
    username: 'avant_garde_zara',
    avatar: 'https://images.pexels.com/photos/1559486/pexels-photo-1559486.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=600&fit=crop',
    caption: 'Breaking boundaries with avant-garde fashion 🔥 This experimental piece challenges traditional silhouettes. Fashion is art!',
    upvotes: 756,
    downvotes: 34,
    commentCount: 112,
    shares: 67,
    createdAt: new Date(Date.now() - 1000 * 60 * 105).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'limited',
    tags: ['avant-garde', 'experimental', 'art']
  },
  {
    id: '19',
    userId: 'd_luxe_alessandro',
    username: 'luxe_alessandro',
    avatar: 'https://images.pexels.com/photos/1758144/pexels-photo-1758144.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=600&fit=crop',
    caption: 'Italian luxury at its finest 🇮🇹 This silk evening gown embodies timeless elegance. Crafted in our Milano atelier with love.',
    upvotes: 1023,
    downvotes: 12,
    commentCount: 203,
    shares: 134,
    createdAt: new Date(Date.now() - 1000 * 60 * 135).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'exclusive',
    tags: ['luxury', 'silk', 'evening']
  },
  {
    id: '20',
    userId: 'd_minimalist_yuki',
    username: 'minimalist_yuki',
    avatar: 'https://images.pexels.com/photos/1674752/pexels-photo-1674752.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=600&fit=crop',
    caption: 'Less is more 🤍 This minimalist capsule collection focuses on clean lines and perfect proportions. Simplicity is the ultimate sophistication.',
    upvotes: 567,
    downvotes: 8,
    commentCount: 78,
    shares: 42,
    createdAt: new Date(Date.now() - 1000 * 60 * 165).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['minimalist', 'capsule', 'clean']
  },
  {
    id: '21',
    userId: 'd_futuristic_nova',
    username: 'futuristic_nova',
    avatar: 'https://images.pexels.com/photos/1300402/pexels-photo-1300402.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=600&fit=crop',
    caption: 'Welcome to the future of fashion 🚀 This tech-wear piece features smart fabrics and LED integration. Fashion meets technology!',
    upvotes: 834,
    downvotes: 45,
    commentCount: 134,
    shares: 89,
    createdAt: new Date(Date.now() - 1000 * 60 * 195).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'pre-order',
    tags: ['futuristic', 'tech-wear', 'smart']
  },
  {
    id: '22',
    userId: 'd_romantic_celeste',
    username: 'romantic_celeste',
    avatar: 'https://images.pexels.com/photos/1391498/pexels-photo-1391498.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=600&fit=crop',
    caption: 'Romance never goes out of style 💕 This ethereal dress captures the essence of feminine grace. Perfect for special moments.',
    upvotes: 712,
    downvotes: 16,
    commentCount: 98,
    shares: 56,
    createdAt: new Date(Date.now() - 1000 * 60 * 225).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['romantic', 'ethereal', 'feminine']
  },
  {
    id: '23',
    userId: 'd_edgy_phoenix',
    username: 'edgy_phoenix',
    avatar: 'https://images.pexels.com/photos/1542085/pexels-photo-1542085.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=600&fit=crop',
    caption: 'Rebellion meets high fashion 🔥 This leather ensemble pushes boundaries while maintaining sophistication. Dare to be different!',
    upvotes: 923,
    downvotes: 67,
    commentCount: 145,
    shares: 78,
    createdAt: new Date(Date.now() - 1000 * 60 * 255).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'limited',
    tags: ['edgy', 'leather', 'rebellion']
  },
  {
    id: '24',
    userId: 'd_sustainable_iris',
    username: 'sustainable_iris',
    avatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1489980557514-251d61e3eeb6?w=400&h=600&fit=crop',
    caption: 'Fashion with a conscience 🌍 This zero-waste collection proves that sustainable can be stunning. Every thread tells a story of responsibility.',
    upvotes: 645,
    downvotes: 11,
    commentCount: 87,
    shares: 123,
    createdAt: new Date(Date.now() - 1000 * 60 * 285).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['sustainable', 'zero-waste', 'conscious']
  },
  {
    id: '25',
    userId: 'd_haute_couture_max',
    username: 'haute_couture_max',
    avatar: 'https://images.pexels.com/photos/1704488/pexels-photo-1704488.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=600&fit=crop',
    caption: 'Haute couture perfection ✨ 200 hours of meticulous handwork went into this masterpiece. True artistry in fashion form.',
    upvotes: 1156,
    downvotes: 19,
    commentCount: 234,
    shares: 167,
    createdAt: new Date(Date.now() - 1000 * 60 * 315).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'exclusive',
    tags: ['haute-couture', 'handwork', 'artistry']
  },
  // 10 User Posts
  {
    id: '26',
    userId: 'u_fashionista_emma',
    username: 'fashionista_emma',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/7679720/pexels-photo-7679720.jpeg?w=400&h=600&fit=crop',
    caption: 'Thrift store find of the century! 🛍️ This vintage jacket was only $15 and it fits like it was made for me. Sustainable fashion wins again!',
    upvotes: 342,
    downvotes: 8,
    commentCount: 67,
    shares: 23,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'thrift',
    tags: ['thrift', 'vintage', 'sustainable']
  },
  {
    id: '27',
    userId: 'u_style_maven',
    username: 'style_maven',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg?w=400&h=600&fit=crop',
    caption: 'Coffee date outfit sorted ☕ Sometimes the simplest combinations create the most impact. Comfort meets style!',
    upvotes: 198,
    downvotes: 5,
    commentCount: 34,
    shares: 12,
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['casual', 'coffee', 'simple']
  },
  {
    id: '28',
    userId: 'u_trendy_alex',
    username: 'trendy_alex',
    avatar: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg?w=400&h=600&fit=crop',
    caption: 'Festival season is here! 🎵 This boho look is perfect for dancing under the stars. Can\'t wait for the weekend!',
    upvotes: 267,
    downvotes: 12,
    commentCount: 45,
    shares: 18,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'seasonal',
    tags: ['festival', 'boho', 'weekend']
  },
  {
    id: '29',
    userId: 'u_chic_sophia',
    username: 'chic_sophia',
    avatar: 'https://images.pexels.com/photos/1858175/pexels-photo-1858175.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/3755706/pexels-photo-3755706.jpeg?w=400&h=600&fit=crop',
    caption: 'Power dressing for my presentation today 💪 This blazer gives me all the confidence I need. Ready to conquer the boardroom!',
    upvotes: 423,
    downvotes: 7,
    commentCount: 56,
    shares: 29,
    createdAt: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['power-dressing', 'blazer', 'confidence']
  },
  {
    id: '30',
    userId: 'u_urban_maya',
    username: 'urban_maya',
    avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?w=400&h=600&fit=crop',
    caption: 'Street style vibes in the city 🏙️ This oversized hoodie is my comfort zone. Sometimes casual is the way to go!',
    upvotes: 189,
    downvotes: 4,
    commentCount: 28,
    shares: 15,
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['street-style', 'hoodie', 'casual']
  },
  {
    id: '31',
    userId: 'u_boho_luna',
    username: 'boho_luna',
    avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg?w=400&h=600&fit=crop',
    caption: 'Embracing my inner bohemian goddess 🌙 This flowy dress makes me feel like I\'m dancing with the wind. Free spirit energy!',
    upvotes: 312,
    downvotes: 9,
    commentCount: 48,
    shares: 21,
    createdAt: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['bohemian', 'flowy', 'free-spirit']
  },
  {
    id: '32',
    userId: 'u_minimal_kai',
    username: 'minimal_kai',
    avatar: 'https://images.pexels.com/photos/1674752/pexels-photo-1674752.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/3394658/pexels-photo-3394658.jpeg?w=400&h=600&fit=crop',
    caption: 'Minimalism at its finest 🤍 This monochrome look proves that you don\'t need much to make a statement. Less truly is more.',
    upvotes: 234,
    downvotes: 3,
    commentCount: 31,
    shares: 17,
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['minimalism', 'monochrome', 'statement']
  },
  {
    id: '33',
    userId: 'u_vintage_rose',
    username: 'vintage_rose',
    avatar: 'https://images.pexels.com/photos/1462980/pexels-photo-1462980.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg?w=400&h=600&fit=crop',
    caption: 'Vintage vibes never go out of style 🌹 Found this gem at a local vintage shop. The 70s called and I answered!',
    upvotes: 387,
    downvotes: 14,
    commentCount: 62,
    shares: 34,
    createdAt: new Date(Date.now() - 1000 * 60 * 270).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'vintage',
    tags: ['vintage', '70s', 'retro']
  },
  {
    id: '34',
    userId: 'u_edgy_zoe',
    username: 'edgy_zoe',
    avatar: 'https://images.pexels.com/photos/1080213/pexels-photo-1080213.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?w=400&h=600&fit=crop',
    caption: 'Channeling my inner rockstar 🎸 This leather jacket is my armor against the world. Ready to take on anything!',
    upvotes: 456,
    downvotes: 23,
    commentCount: 78,
    shares: 41,
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    isMustHave: false,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['edgy', 'leather', 'rockstar']
  },
  {
    id: '35',
    userId: 'u_classic_james',
    username: 'classic_james',
    avatar: 'https://images.pexels.com/photos/1559486/pexels-photo-1559486.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1381553/pexels-photo-1381553.jpeg?w=400&h=600&fit=crop',
    caption: 'Classic never goes out of style 👔 This timeless suit makes me feel like I could conquer the world. Elegance is eternal.',
    upvotes: 298,
    downvotes: 6,
    commentCount: 42,
    shares: 19,
    createdAt: new Date(Date.now() - 1000 * 60 * 330).toISOString(),
    isMustHave: true,
    isStory: false,
    isLiked: false,
    isDisliked: false,
    isSuperVoted: false,
    moqStatus: 'available',
    tags: ['classic', 'suit', 'timeless']
  }
];

const rawStories: Post[] = [
  {
    id: 'story1',
    userId: 'u_fashionista_emma',
    username: 'fashionista_emma',
    avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Behind the scenes of today\'s shoot! 📸',
    upvotes: 89,
    downvotes: 3,
    commentCount: 12,
    isSuperVoted: false,
    shares: 5,
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    isMustHave: false,
    isStory: true,
    isLiked: false,
    isDisliked: false,
    tags: ['behind the scenes', 'shoot']
  },
  {
    id: 'story2',
    userId: 'u_style_maven',
    username: 'style_maven',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    imageUrl: 'https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=400&h=600&fit=crop',
    caption: 'Quick styling tip! ✨',
    upvotes: 67,
    downvotes: 2,
    commentCount: 8,
    shares: 3,
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    isMustHave: false,
    isStory: true,
    isLiked: false,
    isDisliked: false,
    tags: ['styling', 'tips']
  }
];

// Generate users from posts and stories
const dresscodes = ['Streetwear', 'Avant-garde', 'Casual', 'Minimalist', 'Vintage', 'Athleisure', 'Formal', 'Event/Party'];

// Additional designer profiles with unique clothing styles (20 designers total)
const additionalDesigners = [
  {
    id: 'd_futuristic_cyber',
    username: 'cyberstyle_designs',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    name: 'CyberStyle Designs',
    bio: 'Futuristic fashion for the digital age',
    quote: 'The future of fashion is now 🔮',
    specialty: 'Futuristic',
    dresscode: 'Avant-garde',
  },
  {
    id: 'd_minimalist_clean',
    username: 'cleanlines_fashion',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    name: 'CleanLines Fashion',
    bio: 'Minimalist elegance meets modern sophistication',
    quote: 'Less is more, but better ✨',
    specialty: 'Minimalist',
    dresscode: 'Minimalist',
  },
  {
    id: 'd_rock_star',
    username: 'vintage_rockstar',
    avatar: 'https://images.pexels.com/photos/3056057/pexels-photo-3056057.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop&crop=face',
    name: 'Vintage Rockstar',
    bio: 'Classic rock-inspired vintage fashion with rebellious edge',
    quote: 'Rock the vintage world with timeless style 🎸',
    specialty: 'Vintage Rock',
    dresscode: 'Vintage',
  },
  {
    id: 'd_vintage_retro',
    username: 'retrochic_vintage',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    name: 'RetroChic Vintage',
    bio: 'Timeless vintage pieces with modern twists',
    quote: 'Vintage never goes out of style 🕰️',
    specialty: 'Vintage',
    dresscode: 'Vintage',
  },
  {
    id: 'd_athleisure_sport',
    username: 'sportluxe_active',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    name: 'SportLuxe Active',
    bio: 'Where athletic meets luxury',
    quote: 'Active lifestyle, luxurious comfort 🏃‍♀️',
    specialty: 'Athleisure',
    dresscode: 'Athleisure',
  },
  {
    id: 'd_party_celebration',
    username: 'sparkle_fizz',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    name: 'Sparkle & Fizz',
    bio: 'Party fashion that makes every celebration unforgettable ✨',
    quote: 'Life is a party, dress like it! 🎉',
    specialty: 'Party Fashion',
    dresscode: 'Event/Party',
  },
  {
    id: 'd_cocktail_glam',
    username: 'bubbly_chic',
    avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=150&h=150&fit=crop&crop=face',
    name: 'Bubbly Chic',
    bio: 'Glamorous cocktail dresses and event wear for the modern woman 🍸',
    quote: 'Elegance is the only beauty that never fades ✨',
    specialty: 'Cocktail Fashion',
    dresscode: 'Event/Party',
  },
  {
    id: 'd_night_out_chic',
    username: 'midnight_muse',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    name: 'Midnight Muse',
    bio: 'Chic and sophisticated styles for unforgettable nights out 🌙',
    quote: 'Dress like you own the night 🌟',
    specialty: 'Night Out Fashion',
    dresscode: 'Event/Party',
  },
  {
    id: 'd_festive_couture',
    username: 'confetti_couture',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    name: 'Confetti Couture',
    bio: 'Couture designs for weddings, galas, and special celebrations 💎',
    quote: 'Every event deserves couture perfection 👑',
    specialty: 'Event Couture',
    dresscode: 'Event/Party',
  },
  
  // ============= SET 3.0 DESIGNERS (Blank for now) =============
  {
    id: 'd_blank_301',
    username: 'blank_designer_301',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    name: 'Blank Designer 3.0.1',
    bio: 'Placeholder designer for Set 3.0.1 layout',
    quote: 'Coming soon...',
    specialty: 'To be determined',
    dresscode: 'Minimalist',
  },
  {
    id: 'd_blank_302',
    username: 'blank_designer_302',
    avatar: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?w=150&h=150&fit=crop&crop=face',
    name: 'Blank Designer 3.0.2',
    bio: 'Placeholder designer for Set 3.0.2 layout',
    quote: 'Coming soon...',
    specialty: 'To be determined',
    dresscode: 'Minimalist',
  },
  
  // ============= SET 5.0 DESIGNER (Blank for now) =============
  {
    id: 'd_blank_50',
    username: 'blank_designer_50',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face',
    name: 'Blank Designer 5.0',
    bio: 'Placeholder designer for Set 5.0 layout',
    quote: 'Coming soon...',
    specialty: 'To be determined',
    dresscode: 'Minimalist',
  },
  
  {
    id: 'd_formal_elegant',
    username: 'elegantform_formal',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    name: 'ElegantForm Formal',
    bio: 'Sophisticated formal wear for every occasion',
    quote: 'Elegance is the only beauty that never fades 👔',
    specialty: 'Formal',
    dresscode: 'Formal',
  },
  {
    id: 'd_street_urban',
    username: 'urbanedge_street',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    name: 'UrbanEdge Street',
    bio: 'Urban street style for the city dweller',
    quote: 'Street style is the voice of the city 🏙️',
    specialty: 'Streetwear',
    dresscode: 'Streetwear',
  },
  {
    id: 'd_artistic_creative',
    username: 'artfashion_creative',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    name: 'ArtFashion Creative',
    bio: 'Wearable art pieces for the creative soul',
    quote: 'Fashion is art you can wear 🎨',
    specialty: 'Artistic',
    dresscode: 'Avant-garde',
  },
  {
    id: 'd_luxury_premium',
    username: 'luxurybrand_premium',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    name: 'LuxuryBrand Premium',
    bio: 'Premium luxury fashion for the discerning',
    quote: 'Luxury is not a price, it\'s a lifestyle 💎',
    specialty: 'Luxury',
    dresscode: 'Formal',
  },
  {
    id: 'd_denim_casual',
    username: 'denimlife_casual',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    name: 'DenimLife Casual',
    bio: 'Casual denim fashion for everyday life',
    quote: 'Denim is forever 👖',
    specialty: 'Casual',
    dresscode: 'Casual',
  },
  {
    id: 'd_elegant_gowns',
    username: 'elegantgowns_formal',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    name: 'ElegantGowns Formal',
    bio: 'Elegant evening wear and formal gowns',
    quote: 'Every woman deserves to feel like a queen 👑',
    specialty: 'Elegant',
    dresscode: 'Formal',
  },
  {
    id: 'd_tech_futuristic',
    username: 'techfashion_future',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    name: 'TechFashion Future',
    bio: 'Technology meets fashion innovation',
    quote: 'The future is wearable 🤖',
    specialty: 'Tech',
    dresscode: 'Avant-garde',
  },
  {
    id: 'd_classic_traditional',
    username: 'classicstyle_traditional',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    name: 'ClassicStyle Traditional',
    bio: 'Traditional classics with modern appeal',
    quote: 'Classics never die, they evolve 📚',
    specialty: 'Classic',
    dresscode: 'Formal',
  },
  {
    id: 'd_bold_statement',
    username: 'boldfashion_statement',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    name: 'BoldFashion Statement',
    bio: 'Bold statement pieces for the confident',
    quote: 'Make a statement without saying a word 💪',
    specialty: 'Bold',
    dresscode: 'Avant-garde',
  },
  {
    id: 'd_sustainable_eco',
    username: 'ecostyle_sustainable',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    name: 'EcoStyle Sustainable',
    bio: 'Sustainable fashion for a better future',
    quote: 'Fashion that cares for the planet 🌍',
    specialty: 'Sustainable',
    dresscode: 'Casual',
  },
  {
    id: 'd_modern_contemporary',
    username: 'modernmin_contemporary',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    name: 'ModernMin Contemporary',
    bio: 'Contemporary minimalism for modern life',
    quote: 'Modern simplicity meets contemporary elegance 🏢',
    specialty: 'Modern',
    dresscode: 'Minimalist',
  },
  {
    id: 'd_creative_artistic',
    username: 'retro_creative',
    avatar: 'https://images.pexels.com/photos/3491940/pexels-photo-3491940.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop&crop=face',
    name: 'Retro Creative',
    bio: 'Artistic retro fashion blending creativity with vintage aesthetics',
    quote: 'Express your creativity through timeless vintage art 🎭',
    specialty: 'Retro Creative',
    dresscode: 'Vintage',
  },
  {
    id: 'd_high_fashion',
    username: 'highfashion_luxury',
    avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
    name: 'HighFashion Luxury',
    bio: 'High fashion for the luxury market',
    quote: 'Luxury is in the details ✨',
    specialty: 'High Fashion',
    dresscode: 'Formal',
  },
  {
    id: 'd_street_style',
    username: 'streetstyle_urban',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&h=150&fit=crop&crop=face',
    name: 'StreetStyle Urban',
    bio: 'Urban street style for the city',
    quote: 'Street style is the pulse of the city 🚶‍♀️',
    specialty: 'Street Style',
    dresscode: 'Streetwear',
  },
];

// Import story creators to add to main users
import { getAllStoryCreators } from './mockStoryData';
import { dedupeBy, dedupeByProperty } from '../utils/dedupeUtils';

// Generate users from posts and stories (these will be non-designers with round profiles) - FIXED VALUES
const generatedUsers = Array.from(
  new Map(
    [...rawPosts, ...rawStories].map((item, index) => [
      item.username,
      {
        id: item.userId,
        username: item.username,
        avatar: item.avatar,
        name: item.username.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
        bio: `Fashion enthusiast and style creator`,
        quote: `Living life in style ✨`,
        followerCount: 3000 + (index * 300), // Fixed values
        dcPoints: 1500 + (index * 150), // Fixed values
        isDesigner: false, // All generated users are non-designers (round profiles)
        impressions: 15000 + (index * 1500), // Fixed values
        isAd: false,
        dresscode: dresscodes[index % dresscodes.length], // Fixed based on index
      },
    ])
  ).values()
);

// Convert story creators to users - FIXED VALUES to prevent re-rendering
const storyCreatorsAsUsers = getAllStoryCreators().map((creator, index) => ({
  id: creator.id,
  username: creator.username,
  avatar: creator.avatar,
  name: creator.displayName,
  bio: `${creator.isVerified ? 'Professional Designer' : 'Fashion Enthusiast'} sharing daily style inspiration`,
  quote: creator.isVerified ? 'Creating tomorrow\'s fashion today ✨' : 'Style is my passion 💫',
  followerCount: creator.isVerified ? 25000 + (index * 1000) : 5000 + (index * 500), // Fixed values based on index
  dcPoints: creator.isVerified ? 12000 + (index * 500) : 3000 + (index * 200), // Fixed values
  isDesigner: creator.isVerified,
  impressions: creator.isVerified ? 125000 + (index * 5000) : 25000 + (index * 2000), // Fixed values
  isAd: false,
  postsCount: 15 + (index % 20), // Fixed values
  dresscode: dresscodes[index % dresscodes.length], // Fixed based on index
}));

// Add current user (user1) with Squid Game avatar
// Total users: 1 (current user) + 50 story creators (30 users + 20 designers) + legacy users
// Distribution: Story creators are the primary users, legacy users for backwards compatibility
export const users: User[] = [
  {
    id: 'user1',
    username: 'current_user',
    avatar: 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg',
    name: 'Current User',
    bio: 'Fashion enthusiast exploring the latest trends and styles',
    quote: 'Style is a way to say who you are without having to speak ✨',
    followerCount: 1250,
    followingCount: 150, // Add missing property
    postCount: 12, // Add missing property
    dcPoints: 2850,
    isDesigner: false, // Non-designer (round profile)
    impressions: 15000,
    isAd: false,
    isCurrentUser: true, // Add missing isCurrentUser property
    dresscode: 'Streetwear',
  },
  // HARDCODED DESIGNER USERS FOR SEARCH FEED SETS
  {
    id: 'd_couture_elena',
    username: 'couture_elena',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
    name: 'Couture Elena', // Brand display name (what users see)
    realName: 'Elena Rossi', // Real name (backend only)
    bio: 'Haute Couture Designer • Milan Fashion Week Regular • Creating timeless elegance ✨',
    quote: 'Fashion is art you can wear every day',
    followerCount: 45000,
    followingCount: 280,
    postCount: 186,
    dcPoints: 28500,
    isDesigner: true,
    impressions: 850000,
    isAd: false,
    isCurrentUser: false,
    dresscode: 'Haute Couture',
  },
  {
    id: 'd_atelier_marco',
    username: 'atelier_marco',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    name: 'Atelier Marco', // Brand display name (what users see)
    realName: 'Marco Valentino', // Real name (backend only)
    bio: 'Sustainable Fashion Pioneer • Eco-Friendly Materials • Making fashion green 🌿',
    quote: 'Sustainability is the new luxury',
    followerCount: 32000,
    followingCount: 420,
    postCount: 124,
    dcPoints: 19800,
    isDesigner: true,
    impressions: 620000,
    isAd: false,
    isCurrentUser: false,
    dresscode: 'Sustainable',
  },
  {
    id: 'd_avant_garde_zara',
    username: 'avant_garde_zara',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&h=150&fit=crop&crop=face',
    name: 'Avant-garde Zara', // Brand display name (what users see)
    realName: 'Zara Kim', // Real name (backend only)
    bio: 'Avant-garde Designer • Tokyo Street Fashion • Pushing boundaries daily 🎨',
    quote: 'Fashion should disturb the comfortable',
    followerCount: 38000,
    followingCount: 195,
    postCount: 215,
    dcPoints: 24300,
    isDesigner: true,
    impressions: 720000,
    isAd: false,
    isCurrentUser: false,
    dresscode: 'Avant-garde',
  },
  {
    id: 'd_vintage_luna',
    username: 'vintage_luna',
    avatar: 'https://images.pexels.com/photos/6109671/pexels-photo-6109671.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop&crop=face',
    name: 'Luna Vintage', // Brand display name (what users see)
    realName: 'Luna Martinez', // Real name (backend only)
    bio: 'Vintage Fashion Curator • Retro Revival Expert • Bringing classic style to modern times 🌙',
    quote: 'Vintage never goes out of style',
    followerCount: 28000,
    followingCount: 315,
    postCount: 156,
    dcPoints: 22100,
    isDesigner: true,
    impressions: 680000,
    isAd: false,
    isCurrentUser: false,
    dresscode: 'Vintage',
  },
  // Add all 50 story creators as main app users (30 users + 20 designers)
  ...storyCreatorsAsUsers,
  // Keep legacy users for backwards compatibility with existing posts/stories
  ...generatedUsers, // Non-designers from posts/stories (round profiles)
  // Add additional designers with enhanced profiles (legacy designers) - FIXED VALUES
  ...additionalDesigners.map((designer, index) => ({
    ...designer,
    followerCount: 35000 + (index * 2000), // Fixed values
    dcPoints: 15000 + (index * 800), // Fixed values
    isDesigner: true, // All designers (square profiles)
    impressions: 175000 + (index * 10000), // Fixed values
    isAd: false,
    postsCount: 25 + (index % 30), // Fixed values
  })),
];

// Apply deduplication to posts, stories, and comments
export const posts: Post[] = dedupeBy(rawPosts, (post) => post.imageUrl);
export const stories: Post[] = dedupeBy(rawStories, (story) => story.imageUrl);
const rawComments: Comment[] = [
  {
    id: 'c1',
    username: 'style_lover',
    avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    text: 'Absolutely love this look! Where did you get that sweater?',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    upvotes: 12,
    downvotes: 0
  },
  {
    id: 'c2',
    username: 'fashion_guru',
    avatar: 'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    text: 'The color coordination is perfect! 👌',
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    upvotes: 8,
    downvotes: 1
  },
  {
    id: 'c3',
    username: 'trendy_teen',
    avatar: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    text: 'Need this entire outfit in my closet ASAP! 😍',
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    upvotes: 15,
    downvotes: 0
  }
];

// Notifications data
export const notifications = [
  // Recent notifications (last hour)
  {
    id: 'notif1',
    userId: 'user1',
    relatedUserIds: ['u_style_maven', 'u_urban_chic'],
    content: 'liked your post about autumn vibes',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
  },
  {
    id: 'notif2',
    userId: 'user1',
    relatedUserIds: ['u_trendy_alex'],
    content: 'started following you',
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
  },
  {
    id: 'notif3',
    userId: 'user1',
    relatedUserIds: ['u_boho_belle'],
    content: 'shared your post to their story',
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
  },
  {
    id: 'notif4',
    userId: 'user1',
    relatedUserIds: ['u_street_style_sam'],
    content: 'tagged you in a photo',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'notif5',
    userId: 'user1',
    relatedUserIds: ['u_fashionista_emma'],
    content: 'sent you a direct message',
    createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
  },

  // Earlier today (2-6 hours ago)
  {
    id: 'notif6',
    userId: 'user1',
    relatedUserIds: ['u_vintage_vibes', 'u_elegant_sophia', 'u_color_pop_maya'],
    content: 'commented: "Amazing style inspiration!"',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: 'notif7',
    userId: 'user1',
    relatedUserIds: ['u_casual_king'],
    content: 'requested to collaborate on a challenge',
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
  },
  {
    id: 'notif8',
    userId: 'user1',
    relatedUserIds: ['u_minimalist_mike'],
    content: 'voted for your outfit in the style battle',
    createdAt: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
  },
  {
    id: 'notif9',
    userId: 'user1',
    relatedUserIds: ['u_boho_belle', 'u_street_style_sam'],
    content: 'saved your post to their collection',
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
  },
  {
    id: 'notif10',
    userId: 'user1',
    relatedUserIds: ['u_trendy_alex'],
    content: 'mentioned you in their story',
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
  {
    id: 'notif11',
    userId: 'user1',
    relatedUserIds: ['u_urban_chic'],
    content: 'invited you to join a fashion challenge',
    createdAt: new Date(Date.now() - 1000 * 60 * 330).toISOString(),
  },

  // Yesterday
  {
    id: 'notif12',
    userId: 'user1',
    relatedUserIds: ['u_style_maven', 'u_fashionista_emma', 'u_vintage_vibes'],
    content: 'liked your comment on trending styles',
    createdAt: new Date(Date.now() - 1000 * 60 * 480).toISOString(),
  },
  {
    id: 'notif13',
    userId: 'user1',
    relatedUserIds: ['u_elegant_sophia'],
    content: 'featured your outfit in their weekly roundup',
    createdAt: new Date(Date.now() - 1000 * 60 * 600).toISOString(),
  },
  {
    id: 'notif14',
    userId: 'user1',
    relatedUserIds: ['u_color_pop_maya'],
    content: 'reposted your story',
    createdAt: new Date(Date.now() - 1000 * 60 * 720).toISOString(),
  },
  {
    id: 'notif15',
    userId: 'user1',
    relatedUserIds: ['u_casual_king', 'u_minimalist_mike'],
    content: 'joined your live styling session',
    createdAt: new Date(Date.now() - 1000 * 60 * 840).toISOString(),
  },
  {
    id: 'notif16',
    userId: 'user1',
    relatedUserIds: ['u_boho_belle'],
    content: 'purchased an item from your closet sale',
    createdAt: new Date(Date.now() - 1000 * 60 * 960).toISOString(),
  },

  // This week
  {
    id: 'notif17',
    userId: 'user1',
    relatedUserIds: ['u_street_style_sam'],
    content: 'nominated you for Style Influencer of the Week',
    createdAt: new Date(Date.now() - 1000 * 60 * 1200).toISOString(),
  },
  {
    id: 'notif18',
    userId: 'user1',
    relatedUserIds: ['u_trendy_alex', 'u_urban_chic'],
    content: 'added your post to their favorites',
    createdAt: new Date(Date.now() - 1000 * 60 * 1440).toISOString(),
  },
  {
    id: 'notif19',
    userId: 'user1',
    relatedUserIds: ['u_fashionista_emma'],
    content: 'created a lookbook inspired by your style',
    createdAt: new Date(Date.now() - 1000 * 60 * 1680).toISOString(),
  },
  {
    id: 'notif20',
    userId: 'user1',
    relatedUserIds: ['u_vintage_vibes', 'u_elegant_sophia', 'u_color_pop_maya', 'u_casual_king'],
    content: 'participated in your style challenge',
    createdAt: new Date(Date.now() - 1000 * 60 * 1920).toISOString(),
  },
  {
    id: 'notif21',
    userId: 'user1',
    relatedUserIds: ['u_minimalist_mike'],
    content: 'subscribed to your styling tips',
    createdAt: new Date(Date.now() - 1000 * 60 * 2160).toISOString(),
  },

  // Older notifications
  {
    id: 'notif22',
    userId: 'user1',
    relatedUserIds: ['u_boho_belle', 'u_street_style_sam'],
    content: 'won the sustainable fashion challenge you created',
    createdAt: new Date(Date.now() - 1000 * 60 * 2880).toISOString(),
  },
  {
    id: 'notif23',
    userId: 'user1',
    relatedUserIds: ['u_style_maven'],
    content: 'recommended your profile to their followers',
    createdAt: new Date(Date.now() - 1000 * 60 * 3600).toISOString(),
  },
  {
    id: 'notif24',
    userId: 'user1',
    relatedUserIds: ['u_trendy_alex', 'u_urban_chic', 'u_fashionista_emma'],
    content: 'celebrated your 1000 followers milestone',
    createdAt: new Date(Date.now() - 1000 * 60 * 4320).toISOString(),
  },
  {
    id: 'notif25',
    userId: 'user1',
    relatedUserIds: ['u_elegant_sophia'],
    content: 'gifted you premium styling tools',
    createdAt: new Date(Date.now() - 1000 * 60 * 5040).toISOString(),
  },
];

// Enhanced Messages data with realistic conversations for each tab
export const messages = [
  // Private Chat 1: Style Maven (Fashion Collaboration)
  {
    id: 'msg1',
    senderId: 'u_style_maven',
    receiverId: 'user1',
    content: 'Hey! Love your latest post about sustainable fashion. Where did you get that jacket?',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    isRead: false,
  },
  {
    id: 'msg2',
    senderId: 'user1',
    receiverId: 'u_style_maven',
    content: 'Thanks! It\'s from a local designer. I can share the details if you\'re interested!',
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    isRead: true,
  },
  {
    id: 'msg3',
    senderId: 'u_style_maven',
    receiverId: 'user1',
    content: 'Yes please! I\'m working on a sustainable fashion blog and would love to feature it',
    createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    isRead: true,
  },
  {
    id: 'msg4',
    senderId: 'user1',
    receiverId: 'u_style_maven',
    content: 'Perfect! The designer is @eco_chic_studio on Instagram. They use 100% recycled materials',
    createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    isRead: true,
  },

  // Private Chat 2: Urban Chic (Project Collaboration)
  {
    id: 'msg5',
    senderId: 'u_urban_chic',
    receiverId: 'user1',
    content: 'Your styling tips are amazing! Can we collaborate on a project?',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isRead: false,
  },
  {
    id: 'msg6',
    senderId: 'user1',
    receiverId: 'u_urban_chic',
    content: 'Absolutely! What kind of project did you have in mind?',
    createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    isRead: true,
  },
  {
    id: 'msg7',
    senderId: 'u_urban_chic',
    receiverId: 'user1',
    content: 'I\'m planning a street style photo series for my portfolio. Your aesthetic would be perfect!',
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    isRead: true,
  },

  // Private Chat 3: Trendy Alex (Style Discussion)
  {
    id: 'msg8',
    senderId: 'u_trendy_alex',
    receiverId: 'user1',
    content: 'Just saw your story! That outfit is fire 🔥',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    isRead: true,
  },
  {
    id: 'msg9',
    senderId: 'user1',
    receiverId: 'u_trendy_alex',
    content: 'Thank you! I was experimenting with layering. The weather has been so unpredictable lately',
    createdAt: new Date(Date.now() - 1000 * 60 * 115).toISOString(),
    isRead: true,
  },
  {
    id: 'msg10',
    senderId: 'u_trendy_alex',
    receiverId: 'user1',
    content: 'Tell me about it! What\'s your secret to perfect layering?',
    createdAt: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    isRead: true,
  },

  // Private Chat 4: Boho Belle (Style Advice)
  {
    id: 'msg11',
    senderId: 'u_boho_belle',
    receiverId: 'user1',
    content: 'Do you have any tips for mixing patterns? Your recent post was so inspiring!',
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    isRead: false,
  },
  {
    id: 'msg12',
    senderId: 'user1',
    receiverId: 'u_boho_belle',
    content: 'Absolutely! The key is to vary the scale of patterns. Start with one bold pattern and add smaller ones.',
    createdAt: new Date(Date.now() - 1000 * 60 * 175).toISOString(),
    isRead: false,
  },
  {
    id: 'msg13',
    senderId: 'u_boho_belle',
    receiverId: 'user1',
    content: 'That makes so much sense! Any specific pattern combinations you love?',
    createdAt: new Date(Date.now() - 1000 * 60 * 170).toISOString(),
    isRead: false,
  },

  // Private Chat 5: Sustainable Sara (Eco Fashion Discussion)
  {
    id: 'msg14',
    senderId: 'u_sustainable_sara',
    receiverId: 'user1',
    content: 'Hi! I loved your post about thrift shopping. Any tips for finding quality pieces?',
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    isRead: false,
  },
  {
    id: 'msg15',
    senderId: 'user1',
    receiverId: 'u_sustainable_sara',
    content: 'Hi Sara! Always check the fabric content and look for natural materials like cotton, wool, and silk',
    createdAt: new Date(Date.now() - 1000 * 60 * 235).toISOString(),
    isRead: true,
  },

  // Private Chat 6: Tech Wear Tom (Innovation Discussion)
  {
    id: 'msg16',
    senderId: 'u_tech_wear_tom',
    receiverId: 'user1',
    content: 'Your tech wear post was incredible! Have you tried any smart fabrics yet?',
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    isRead: false,
  },
  {
    id: 'msg17',
    senderId: 'user1',
    receiverId: 'u_tech_wear_tom',
    content: 'Thanks Tom! I\'ve been experimenting with moisture-wicking fabrics. Any recommendations?',
    createdAt: new Date(Date.now() - 1000 * 60 * 295).toISOString(),
    isRead: true,
  },

  // Private Chat 7: Luxury Luna (High-End Fashion)
  {
    id: 'msg18',
    senderId: 'u_luxury_luna',
    receiverId: 'user1',
    content: 'Your luxury fashion insights are spot on! What\'s your take on investment pieces?',
    createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    isRead: false,
  },
  {
    id: 'msg19',
    senderId: 'user1',
    receiverId: 'u_luxury_luna',
    content: 'Thank you Luna! I believe in quality over quantity. A well-made piece lasts forever',
    createdAt: new Date(Date.now() - 1000 * 60 * 355).toISOString(),
    isRead: true,
  },

  // Private Chat 8: Trendy Alex - Video Post Discussion (Postcard 3)
  {
    id: 'msg20',
    senderId: 'u_trendy_alex',
    receiverId: 'user1',
    content: 'OMG that mirror moment video is EVERYTHING! ✨ The way you check the fit is so satisfying',
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    isRead: false,
  },
  {
    id: 'msg21',
    senderId: 'user1',
    receiverId: 'u_trendy_alex',
    content: 'Right?! There\'s something so therapeutic about finding that perfect fit moment 🪞✨',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    isRead: true,
  },
  {
    id: 'msg22',
    senderId: 'u_trendy_alex',
    receiverId: 'user1',
    content: 'I literally do this every morning! What\'s your secret to knowing when an outfit is THE one?',
    createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    isRead: true,
  },
  {
    id: 'msg23',
    senderId: 'user1',
    receiverId: 'u_trendy_alex',
    content: 'It\'s all about that confidence boost! When you feel like you can conquer the world in it 💪',
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    isRead: true,
  },

  // Private Chat 9: Style Maven - Video Styling Tips
  {
    id: 'msg24',
    senderId: 'u_style_maven',
    receiverId: 'user1',
    content: 'Your fitting video is pure fashion gold! 🏆 Do you have any mirror check tips?',
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    isRead: false,
  },
  {
    id: 'msg25',
    senderId: 'user1',
    receiverId: 'u_style_maven',
    content: 'Always check from different angles! Front, side, and back views tell the whole story 📐',
    createdAt: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    isRead: true,
  },
  {
    id: 'msg26',
    senderId: 'u_style_maven',
    receiverId: 'user1',
    content: 'Genius! I never thought about the back view. Your attention to detail is incredible 👏',
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    isRead: true,
  },

  // Private Chat 10: Urban Chic - Mirror Moment Discussion
  {
    id: 'msg27',
    senderId: 'u_urban_chic',
    receiverId: 'user1',
    content: 'That mirror moment video hit different! 🔥 The confidence in your eyes says it all',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isRead: false,
  },
  {
    id: 'msg28',
    senderId: 'user1',
    receiverId: 'u_urban_chic',
    content: 'Thank you! There\'s something magical about that moment when everything just clicks ✨',
    createdAt: new Date(Date.now() - 1000 * 60 * 28).toISOString(),
    isRead: true,
  },
  {
    id: 'msg29',
    senderId: 'u_urban_chic',
    receiverId: 'user1',
    content: 'Exactly! It\'s like the outfit chooses you, not the other way around. Pure fashion magic ✨',
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    isRead: true,
  },

  // Private Chat 11: Boho Belle - Fitting Room Vibes
  {
    id: 'msg30',
    senderId: 'u_boho_belle',
    receiverId: 'user1',
    content: 'Your fitting video gives me all the good vibes! 🌸 How do you stay so calm in fitting rooms?',
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    isRead: false,
  },
  {
    id: 'msg31',
    senderId: 'user1',
    receiverId: 'u_boho_belle',
    content: 'I treat it like a fashion adventure! Every piece is a new possibility to discover 🌟',
    createdAt: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
    isRead: true,
  },
  {
    id: 'msg32',
    senderId: 'u_boho_belle',
    receiverId: 'user1',
    content: 'I love that mindset! You\'ve inspired me to embrace the fitting room as my fashion playground 🎪',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isRead: true,
  },

  // Private Chat 12: Sustainable Sara - Video Content Appreciation
  {
    id: 'msg33',
    senderId: 'u_sustainable_sara',
    receiverId: 'user1',
    content: 'Your mirror moment video is so authentic! 💚 It\'s refreshing to see real fashion moments',
    createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    isRead: false,
  },
  {
    id: 'msg34',
    senderId: 'user1',
    receiverId: 'u_sustainable_sara',
    content: 'Thank you Sara! I believe in showing the real process - the good, the bad, and the perfect fits!',
    createdAt: new Date(Date.now() - 1000 * 60 * 37).toISOString(),
    isRead: true,
  },
  {
    id: 'msg35',
    senderId: 'u_sustainable_sara',
    receiverId: 'user1',
    content: 'That\'s what makes your content so relatable! Keep being authentic 💫',
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    isRead: true,
  },

  // Additional comprehensive chat conversations
  // Private Chat 13: Chic Sophia - Fashion Advice
  {
    id: 'msg36',
    senderId: 'u_chic_sophia',
    receiverId: 'user1',
    content: 'Hey! I saw your casual Friday post and I\'m obsessed! 👔 Where did you find that blazer?',
    createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
    isRead: false,
  },
  {
    id: 'msg37',
    senderId: 'user1',
    receiverId: 'u_chic_sophia',
    content: 'Thank you! It\'s from a local boutique downtown. They have amazing workwear pieces!',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isRead: true,
  },
  {
    id: 'msg38',
    senderId: 'u_chic_sophia',
    receiverId: 'user1',
    content: 'Perfect! I\'ve been looking for professional pieces that don\'t feel stuffy. What\'s the boutique called?',
    createdAt: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
    isRead: true,
  },
  {
    id: 'msg39',
    senderId: 'user1',
    receiverId: 'u_chic_sophia',
    content: 'It\'s called "Modern Professional" on 5th Street. They specialize in contemporary workwear! 💼',
    createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
    isRead: true,
  },

  // Private Chat 14: Boho Belle - Festival Fashion
  {
    id: 'msg40',
    senderId: 'u_boho_belle',
    receiverId: 'user1',
    content: 'Your boho dress post is giving me major festival vibes! 🌸 Any tips for festival styling?',
    createdAt: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
    isRead: false,
  },
  {
    id: 'msg41',
    senderId: 'user1',
    receiverId: 'u_boho_belle',
    content: 'Yes! Layers are key - you never know if it\'ll be hot or cold. And comfortable shoes are a must!',
    createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    isRead: true,
  },
  {
    id: 'msg42',
    senderId: 'u_boho_belle',
    receiverId: 'user1',
    content: 'Smart! What about accessories? I always struggle with what to bring vs what to leave at home',
    createdAt: new Date(Date.now() - 1000 * 60 * 58).toISOString(),
    isRead: true,
  },
  {
    id: 'msg43',
    senderId: 'user1',
    receiverId: 'u_boho_belle',
    content: 'Crossbody bags are lifesavers! And statement jewelry that you don\'t mind getting a bit dusty 🎪✨',
    createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    isRead: true,
  },

  // Private Chat 15: Tech Wear Tom - Innovation Discussion
  {
    id: 'msg44',
    senderId: 'u_tech_wear_tom',
    receiverId: 'user1',
    content: 'I\'ve been experimenting with smart fabrics lately! Have you tried any temperature-regulating materials?',
    createdAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(),
    isRead: false,
  },
  {
    id: 'msg45',
    senderId: 'user1',
    receiverId: 'u_tech_wear_tom',
    content: 'That sounds fascinating! I haven\'t tried them yet but I\'m really interested in sustainable tech wear',
    createdAt: new Date(Date.now() - 1000 * 60 * 75).toISOString(),
    isRead: true,
  },
  {
    id: 'msg46',
    senderId: 'u_tech_wear_tom',
    receiverId: 'user1',
    content: 'There\'s this amazing brand doing recycled tech fabrics! I can send you some links if you\'re interested 🔗',
    createdAt: new Date(Date.now() - 1000 * 60 * 72).toISOString(),
    isRead: true,
  },
  {
    id: 'msg47',
    senderId: 'user1',
    receiverId: 'u_tech_wear_tom',
    content: 'Yes please! I\'m always looking for innovative sustainable options. The future of fashion is so exciting! 🚀',
    createdAt: new Date(Date.now() - 1000 * 60 * 70).toISOString(),
    isRead: true,
  },

  // Private Chat 16: Luxury Luna - Investment Pieces
  {
    id: 'msg48',
    senderId: 'u_luxury_luna',
    receiverId: 'user1',
    content: 'I\'ve been building a capsule wardrobe and your posts are so inspiring! 💎 What\'s your approach to investment pieces?',
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    isRead: false,
  },
  {
    id: 'msg49',
    senderId: 'user1',
    receiverId: 'u_luxury_luna',
    content: 'I focus on timeless pieces that work across seasons! A good coat, quality basics, and one statement piece per category',
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    isRead: true,
  },
  {
    id: 'msg50',
    senderId: 'u_luxury_luna',
    receiverId: 'user1',
    content: 'That\'s such a smart strategy! How do you decide what\'s worth the splurge vs what to save on?',
    createdAt: new Date(Date.now() - 1000 * 60 * 87).toISOString(),
    isRead: true,
  },
  {
    id: 'msg51',
    senderId: 'user1',
    receiverId: 'u_luxury_luna',
    content: 'I splurge on things I wear constantly - shoes, outerwear, and bags. Trendy pieces I get more affordable versions! 👜',
    createdAt: new Date(Date.now() - 1000 * 60 * 85).toISOString(),
    isRead: true,
  },

  // Private Chat 17: Vintage Vibes - Thrift Finds
  {
    id: 'msg52',
    senderId: 'u_vintage_vibes',
    receiverId: 'user1',
    content: 'Found the most incredible 90s blazer at the thrift store today! 🛍️ Your thrifting tips really helped!',
    createdAt: new Date(Date.now() - 1000 * 60 * 110).toISOString(),
    isRead: false,
  },
  {
    id: 'msg53',
    senderId: 'user1',
    receiverId: 'u_vintage_vibes',
    content: 'Amazing! I love a good thrift find. The 90s blazers are having such a moment right now ✨',
    createdAt: new Date(Date.now() - 1000 * 60 * 105).toISOString(),
    isRead: true,
  },
  {
    id: 'msg54',
    senderId: 'u_vintage_vibes',
    receiverId: 'user1',
    content: 'Right? And it was only $15! Do you have any styling tips for oversized blazers?',
    createdAt: new Date(Date.now() - 1000 * 60 * 102).toISOString(),
    isRead: true,
  },
  {
    id: 'msg55',
    senderId: 'user1',
    receiverId: 'u_vintage_vibes',
    content: 'Try cinching it with a belt, or wear it open over fitted pieces. Rolling the sleeves adds a casual touch too! 🎯',
    createdAt: new Date(Date.now() - 1000 * 60 * 100).toISOString(),
    isRead: true,
  },

  // Private Chat 18: Street Style Sam - Urban Fashion
  {
    id: 'msg56',
    senderId: 'u_street_style_sam',
    receiverId: 'user1',
    content: 'Your street style game is unmatched! 🔥 I\'m trying to develop my own urban aesthetic. Any advice?',
    createdAt: new Date(Date.now() - 1000 * 60 * 125).toISOString(),
    isRead: false,
  },
  {
    id: 'msg57',
    senderId: 'user1',
    receiverId: 'u_street_style_sam',
    content: 'Thank you! I think street style is all about confidence and mixing unexpected pieces together',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    isRead: true,
  },
  {
    id: 'msg58',
    senderId: 'u_street_style_sam',
    receiverId: 'user1',
    content: 'That makes sense! I\'ve been playing with proportions lately - oversized tops with fitted bottoms',
    createdAt: new Date(Date.now() - 1000 * 60 * 117).toISOString(),
    isRead: true,
  },
  {
    id: 'msg59',
    senderId: 'user1',
    receiverId: 'u_street_style_sam',
    content: 'Perfect! And don\'t forget accessories - they can completely transform a basic outfit into something special 🎨',
    createdAt: new Date(Date.now() - 1000 * 60 * 115).toISOString(),
    isRead: true,
  },
];

// Aftermarket chats data
// Clothing listings for aftermarket
export const clothingListings = [
  {
    id: 'cl1',
    seller: {
      id: 'u_vintage_vibes',
      username: 'vintage_vibes',
      avatar: 'https://images.pexels.com/photos/1239288/pexels-photo-1239288.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: {
      name: 'Vintage Leather Jacket',
      image: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop',
      brand: 'Vintage Collection',
      size: 'M',
    },
    listingType: 'auction',
    dcAmount: 450,
    timeLeft: '2h 15m',
    bids: 12,
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    tags: ['Vintage', 'Premium', 'Rare'],
  },
  {
    id: 'cl2',
    seller: {
      id: 'u_street_style_sam',
      username: 'street_style_sam',
      avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: {
      name: 'Designer Sneakers',
      image: 'https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop',
      brand: 'Nike x Off-White',
      size: '42',
    },
    listingType: 'buy',
    dcAmount: 280,
    condition: 'New',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    tags: ['Limited Edition', 'Streetwear'],
  },
  {
    id: 'cl3',
    seller: {
      id: 'u_fashion_forward',
      username: 'fashion_forward',
      avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: {
      name: 'Silk Evening Dress',
      image: 'https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop',
      brand: 'Custom Design',
      size: 'S',
    },
    listingType: 'swap',
    dcAmount: 0,
    swapFor: 'Designer Handbag',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6),
    tags: ['Handmade', 'Luxury'],
  },
  {
    id: 'cl4',
    seller: {
      id: 'u_minimalist_max',
      username: 'minimalist_max',
      avatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: {
      name: 'Wool Overcoat',
      image: 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop',
      brand: 'COS',
      size: 'L',
    },
    listingType: 'auction',
    dcAmount: 180,
    timeLeft: '1d 4h',
    bids: 8,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12),
    tags: ['Minimalist', 'Quality'],
  },
  {
    id: 'cl5',
    seller: {
      id: 'u_boho_bella',
      username: 'boho_bella',
      avatar: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: {
      name: 'Bohemian Maxi Dress',
      image: 'https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop',
      brand: 'Free People',
      size: 'M',
    },
    listingType: 'buy',
    dcAmount: 95,
    condition: 'Like New',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18),
    tags: ['Boho', 'Festival'],
  },
];

export const aftermarketChats = [
  {
    id: 'am1',
    with: {
      id: 'u_vintage_vibes',
      username: 'vintage_vibes',
      avatar: 'https://images.pexels.com/photos/1239288/pexels-photo-1239288.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: 'Vintage Leather Jacket',
    imageUrl: 'https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'buying',
    lastMessageSenderId: 'u_vintage_vibes',
    unread: 2,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    lastMessage: 'Is the jacket still available? I can offer 400 DC',
    messages: [
      {
        id: 'am1_msg1',
        senderId: 'u_vintage_vibes',
        content: 'Hi! I saw your vintage leather jacket listing. Is it still available?',
        timestamp: '2h ago',
        isRead: true,
      },
      {
        id: 'am1_msg2',
        senderId: 'user1',
        content: 'Yes, it is! It\'s in excellent condition, barely worn',
        timestamp: '1h ago',
        isRead: true,
      },
      {
        id: 'am1_msg3',
        senderId: 'u_vintage_vibes',
        content: 'Perfect! I can offer 400 DC for it. What do you think?',
        timestamp: '30m ago',
        isRead: false,
      },
    ],
  },
  {
    id: 'am2',
    with: {
      id: 'u_street_style_sam',
      username: 'street_style_sam',
      avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: 'Limited Edition Sneakers',
    imageUrl: 'https://images.pexels.com/photos/1040945/pexels-photo-1040945.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'selling',
    lastMessageSenderId: 'user1',
    unread: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    lastMessage: 'Payment received! Will ship tomorrow',
    messages: [
      {
        id: 'am2_msg1',
        senderId: 'u_street_style_sam',
        content: 'Hi! I\'m interested in your Nike x Off-White sneakers. Are they authentic?',
        timestamp: '3h ago',
        isRead: true,
      },
      {
        id: 'am2_msg2',
        senderId: 'user1',
        content: '100% authentic! I have the receipt and box. Size 42, never worn',
        timestamp: '2h ago',
        isRead: true,
      },
      {
        id: 'am2_msg3',
        senderId: 'u_street_style_sam',
        content: 'Great! I\'ll take them for 280 DC. Can you hold them for me?',
        timestamp: '1h ago',
        isRead: true,
      },
      {
        id: 'am2_msg4',
        senderId: 'user1',
        content: 'Payment received! Will ship tomorrow with tracking',
        timestamp: '30m ago',
        isRead: true,
      },
    ],
  },
  {
    id: 'am3',
    with: {
      id: 'u_elegant_sophia',
      username: 'elegant_sophia',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: 'Designer Handbag',
    imageUrl: 'https://images.pexels.com/photos/1183266/pexels-photo-1183266.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'buying',
    lastMessageSenderId: 'u_elegant_sophia',
    unread: 1,
    createdAt: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
    lastMessage: 'Can you send more photos of the interior?',
    messages: [
      {
        id: 'am3_msg1',
        senderId: 'u_elegant_sophia',
        content: 'Hi! I love your designer handbag. Is it still available?',
        timestamp: '4h ago',
        isRead: true,
      },
      {
        id: 'am3_msg2',
        senderId: 'user1',
        content: 'Yes! It\'s a limited edition piece from last season',
        timestamp: '3h ago',
        isRead: true,
      },
      {
        id: 'am3_msg3',
        senderId: 'u_elegant_sophia',
        content: 'Can you send more photos of the interior? I want to see the condition',
        timestamp: '1h ago',
        isRead: false,
      },
    ],
  },
  {
    id: 'am4',
    with: {
      id: 'u_minimalist_max',
      username: 'minimalist_max',
      avatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: 'Wool Overcoat',
    imageUrl: 'https://images.pexels.com/photos/996329/pexels-photo-996329.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'auction',
    lastMessageSenderId: 'u_minimalist_max',
    unread: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    lastMessage: 'Current bid is 180 DC. Auction ends in 1 day',
    messages: [
      {
        id: 'am4_msg1',
        senderId: 'u_minimalist_max',
        content: 'Hi! I\'m interested in your wool overcoat. What\'s the current bid?',
        timestamp: '12h ago',
        isRead: true,
      },
      {
        id: 'am4_msg2',
        senderId: 'user1',
        content: 'Current bid is 180 DC. The auction ends in 1 day',
        timestamp: '11h ago',
        isRead: true,
      },
      {
        id: 'am4_msg3',
        senderId: 'u_minimalist_max',
        content: 'I\'ll place a bid of 200 DC. Love the minimalist design!',
        timestamp: '10h ago',
        isRead: true,
      },
    ],
  },
  {
    id: 'am5',
    with: {
      id: 'u_boho_bella',
      username: 'boho_bella',
      avatar: 'https://images.pexels.com/photos/1065084/pexels-photo-1065084.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    },
    item: 'Bohemian Maxi Dress',
    imageUrl: 'https://images.pexels.com/photos/985635/pexels-photo-985635.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
    status: 'swap',
    lastMessageSenderId: 'user1',
    unread: 0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    lastMessage: 'Would you consider a swap for a designer handbag?',
    messages: [
      {
        id: 'am5_msg1',
        senderId: 'u_boho_bella',
        content: 'Hi! I love your bohemian maxi dress. Would you consider a swap?',
        timestamp: '18h ago',
        isRead: true,
      },
      {
        id: 'am5_msg2',
        senderId: 'user1',
        content: 'Absolutely! What do you have in mind for a swap?',
        timestamp: '17h ago',
        isRead: true,
      },
      {
        id: 'am5_msg3',
        senderId: 'u_boho_bella',
        content: 'I have a designer handbag in excellent condition. Would that work?',
        timestamp: '16h ago',
        isRead: true,
      },
      {
        id: 'am5_msg4',
        senderId: 'user1',
        content: 'Yes! Can you send me photos of the handbag?',
        timestamp: '15h ago',
        isRead: true,
      },
    ],
  },
];

// Challenge notifications data
export interface UserChallengeNotificationCardProps {
  id: string;
  userAvatar: string;
  username: string;
  challengeDescription: string;
  dcEarned: number;
  createdAt?: string;
  isDesigner?: boolean; // Add designer flag for profile image styling
}

export const allChallengeNotifications: UserChallengeNotificationCardProps[] = [
  {
    id: 'challenge1',
    userAvatar: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg',
    username: 'sarah_designs',
    challengeDescription: 'Sustainable Fashion Challenge',
    dcEarned: 150,
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    isDesigner: true, // Designer (square profile)
  },
  {
    id: 'challenge2',
    userAvatar: 'https://images.pexels.com/photos/1542085/pexels-photo-1542085.jpeg',
    username: 'emma_styles',
    challengeDescription: 'Color Coordination Master',
    dcEarned: 200,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    isDesigner: true, // Designer (square profile)
  },
  {
    id: 'challenge3',
    userAvatar: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg',
    username: 'alex.fashion',
    challengeDescription: 'Minimalist Style Expert',
    dcEarned: 175,
    createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    isDesigner: true, // Designer (square profile)
  },
  {
    id: 'challenge4',
    userAvatar: 'https://images.pexels.com/photos/1821095/pexels-photo-1821095.jpeg',
    username: 'maya.designs',
    challengeDescription: 'Cultural Fusion Pioneer',
    dcEarned: 225,
    createdAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
    isDesigner: true, // Designer (square profile)
  },
  {
    id: 'challenge5',
    userAvatar: 'https://images.pexels.com/photos/1840608/pexels-photo-1840608.jpeg',
    username: 'zara.studio',
    challengeDescription: 'Avant-garde Innovation',
    dcEarned: 300,
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
    isDesigner: true, // Designer (square profile)
  },
  {
    id: 'challenge6',
    userAvatar: 'https://images.pexels.com/photos/1516411/pexels-photo-1516411.jpeg',
    username: 'mike_casual',
    challengeDescription: 'Street Style Champion',
    dcEarned: 125,
    createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    isDesigner: false, // Non-designer (round profile)
  },
  {
    id: 'challenge7',
    userAvatar: 'https://images.pexels.com/photos/1547971/pexels-photo-1547971.jpeg',
    username: 'tom_style',
    challengeDescription: 'Accessory Styling Pro',
    dcEarned: 100,
    createdAt: new Date(Date.now() - 1000 * 60 * 420).toISOString(),
    isDesigner: false, // Non-designer (round profile)
  },
];

// Challenges data
export interface Challenge {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  reward: string;
  participants: number;
  deadline: string;
}

export const challenges: Challenge[] = [
  {
    id: 'challenge1',
    title: 'Workfit with Coworker',
    description: 'Post your workfit with your coworker, make a cool pose and show off your style!',
    imageUrl: 'https://images.unsplash.com/photo-1595476147510-1a9b33600fc8?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    reward: '1st place: 50K DC, decreasing to 1K DC for 1000th place',
    participants: 234,
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 23 + 1000 * 60 * 59).toISOString(),
  },
  {
    id: 'challenge2',
    title: 'Monochrome Magic',
    description: 'Design a stunning look using only one color family. Prove that limitation breeds creativity!',
    imageUrl: 'https://images.pexels.com/photos/2466756/pexels-photo-2466756.jpeg',
    reward: '300 DC Points',
    participants: 189,
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 72).toISOString(),
  },
  {
    id: 'challenge3',
    title: 'Street Style Revolution',
    description: 'Capture the essence of urban fashion. Show us your interpretation of modern street style!',
    imageUrl: 'https://images.pexels.com/photos/2850487/pexels-photo-2850487.jpeg',
    reward: '400 DC Points',
    participants: 156,
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 96).toISOString(),
  },
  {
    id: 'challenge4',
    title: 'Vintage Revival',
    description: 'Bring back the classics! Create a modern look inspired by vintage fashion from any era.',
    imageUrl: 'https://images.pexels.com/photos/2783873/pexels-photo-2783873.jpeg',
    reward: '350 DC Points',
    participants: 98,
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 120).toISOString(),
  },
];
// Utility functions
export const getUserById = (id: string): User => {
  if (!Array.isArray(users)) {
    return createFallbackUser(id);
  }
  
  const user = users.find(user => user.id === id);
  if (!user) {
    return createFallbackUser(id);
  }
  return user;
};

const createFallbackUser = (id: string): User => ({
  id: id || 'fallback',
  username: 'Unknown User',
  avatar: 'https://images.pexels.com/photos/1036623/pexels-photo-1036623.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
  name: 'Unknown User',
  bio: 'User not found',
  quote: '',
  followerCount: 0,
  dcPoints: 0,
  isDesigner: false,
  impressions: 0,
  isAd: false,
  postsCount: 0,
});

// Export deduplicated comments
export const comments: Comment[] = dedupeBy(rawComments, (comment) => comment.avatar);

export const getPostById = (id: string): Post | undefined => {
  if (!Array.isArray(posts)) {
    return undefined;
  }
  return [...posts, ...stories].find(post => post.id === id);
};
export const getPostsByUserId = (userId: string): Post[] => {
  return posts.filter(post => post.userId === userId);
};

export const getPostClothingInfo = (postId: string) => {
  const post = getPostById(postId);
  return {
    moqStatus: post?.moqStatus || 'unknown',
    tags: post?.tags || [],
  };
};

export const hasActiveStory = (userIdOrUsername: string): boolean => {
  // Check if user has stories
  const userHasStories = stories.some(story => story.userId === userIdOrUsername || story.username === userIdOrUsername);
  
  if (!userHasStories) return false;
  
  // Check if stories have been viewed using the story state manager
  try {
    const { hasActiveStory: checkActiveStory } = require('../utils/storyStateManager');
    return checkActiveStory(userIdOrUsername);
  } catch (error) {
    // If story state manager is not available, return based on story existence
    return userHasStories;
  }
};

// Mock data for other features