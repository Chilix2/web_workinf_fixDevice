export interface CategoryItem {
  id: string;
  label: string;
  image: string;
  type: 'feed' | 'designer' | 'theme' | 'clothing';
}

// Feed categories (For You, Must Have, Trending, Popular Designers)
export const feedCategories: CategoryItem[] = [
  {
    id: 'for_you',
    label: 'For You',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop',
    type: 'feed'
  },
  {
    id: 'must_have',
    label: 'Must Have',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop',
    type: 'feed'
  },
  {
    id: 'trending',
    label: 'Trending',
    image: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=400&fit=crop',
    type: 'feed'
  },
  {
    id: 'popular_designers',
    label: 'Popular Designers',
    image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=400&fit=crop',
    type: 'designer'
  }
];

// Theme categories (Date Night, Gym, Beach, Office, etc.)
export const themeCategories: CategoryItem[] = [
  {
    id: 'date_night',
    label: 'Date Night',
    image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=400&h=400&fit=crop',
    type: 'theme'
  },
  {
    id: 'gym',
    label: 'Gym',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop',
    type: 'theme'
  },
  {
    id: 'beach',
    label: 'Beach',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop',
    type: 'theme'
  },
  {
    id: 'office',
    label: 'Office',
    image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&h=400&fit=crop',
    type: 'theme'
  },
  {
    id: 'casual',
    label: 'Casual',
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=400&fit=crop',
    type: 'theme'
  },
  {
    id: 'formal',
    label: 'Formal',
    image: 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=400&h=400&fit=crop',
    type: 'theme'
  },
  {
    id: 'party',
    label: 'Party',
    image: 'https://images.unsplash.com/photo-1566479179817-c0e3b2e1c0b0?w=400&h=400&fit=crop',
    type: 'theme'
  },
  {
    id: 'weekend',
    label: 'Weekend',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=400&fit=crop',
    type: 'theme'
  }
];

// Clothing type categories
export const clothingCategories: CategoryItem[] = [
  {
    id: 'dresses',
    label: 'Dresses',
    image: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=400&fit=crop',
    type: 'clothing'
  },
  {
    id: 'tops',
    label: 'Tops',
    image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=400&fit=crop',
    type: 'clothing'
  },
  {
    id: 'bottoms',
    label: 'Bottoms',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=400&fit=crop',
    type: 'clothing'
  },
  {
    id: 'outerwear',
    label: 'Outerwear',
    image: 'https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?w=400&h=400&fit=crop',
    type: 'clothing'
  },
  {
    id: 'shoes',
    label: 'Shoes',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&h=400&fit=crop',
    type: 'clothing'
  },
  {
    id: 'accessories',
    label: 'Accessories',
    image: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=400&fit=crop',
    type: 'clothing'
  },
  {
    id: 'bags',
    label: 'Bags',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
    type: 'clothing'
  },
  {
    id: 'jewelry',
    label: 'Jewelry',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&h=400&fit=crop',
    type: 'clothing'
  }
];

// Combined categories for the carousel in the specified order:
// For You, Must Have, Trending, Popular Designers, Themes (Date Night, Gym, Beach, Office, etc.)
export const allCategories: CategoryItem[] = [
  ...feedCategories,           // For You, Must Have, Trending, Popular Designers
  ...themeCategories,          // Date Night, Gym, Beach, Office, Casual, Formal, Party, Weekend
  ...clothingCategories        // Dresses, Tops, Bottoms, etc.
];
