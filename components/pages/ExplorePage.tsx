import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  StyleSheet, 
  FlatList,
  Dimensions,
  Modal 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Image as ExpoImage } from 'expo-image';
import SearchBar from '../ui/SearchBar';
import { posts, getUserById } from '../../constants/mockData';
import { getPostClothingInfo } from '../../constants/mockData';
import { 
  getClothingTypeById, 
  getSustainableProductionOptionById,
  getFitById,
  getColorById,
  getFabricById,
  getSpecialityById
} from '../../constants/clothingDetails';
import { usePostNavigation } from '../../hooks/usePostNavigation';
import { activeTheme } from '../../constants/themes';
import { 
  Filter, 
  Heart, 
  ShoppingBag, 
  Star, 
  Award, 
  Clock, 
  TrendingUp,
  ChevronRight,
  ChevronLeft,
  X,
  ArrowBigUp
} from 'lucide-react-native';
import MoqBar from '../ui/MoqBar';

const { width } = Dimensions.get('window');

// Mock data for Your Activity
const mockYourActivity = {
  currentPreOrders: [
    {
      id: '1',
      title: 'Eco-Friendly Denim Jacket',
      imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=200&h=300&fit=crop',
      progress: 75,
      timeLeft: '2 days',
      upvotes: 234,
      designer: 'EcoStyle'
    },
    {
      id: '2',
      title: 'Minimalist Summer Dress',
      imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=200&h=300&fit=crop',
      progress: 45,
      timeLeft: '5 days',
      upvotes: 189,
      designer: 'CleanLines'
    }
  ],
  mustHave: [
    {
      id: '3',
      title: 'Vintage Blazer Collection',
      imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=200&h=300&fit=crop',
      progress: 90,
      timeLeft: '1 day',
      upvotes: 567,
      designer: 'RetroChic'
    }
  ],
  readyForPreOrder: [
    {
      id: '4',
      title: 'Streetwear Hoodie Set',
      imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200&h=300&fit=crop',
      progress: 100,
      timeLeft: 'Ready',
      upvotes: 123,
      designer: 'UrbanEdge'
    }
  ],
  upvotedItems: [
    {
      id: '5',
      title: 'Artistic Print Shirt',
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=300&fit=crop',
      progress: 60,
      timeLeft: '3 days',
      upvotes: 89,
      designer: 'ArtFashion'
    }
  ]
};

// Mock data for Categories
const mockCategories = [
  {
    id: '1',
    title: 'Almost Finished',
    items: [
      {
        id: '1',
        title: 'Eco-Friendly Denim Jacket',
        imageUrl: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=200&h=300&fit=crop',
        progress: 85,
        timeLeft: '1 day',
        upvotes: 234,
        designer: 'EcoStyle',
        type: 'Jacket',
        style: 'Sustainable'
      }
    ]
  },
  {
    id: '2',
    title: 'Buy Now',
    items: [
      {
        id: '2',
        title: 'Streetwear Hoodie Set',
        imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=200&h=300&fit=crop',
        progress: 100,
        timeLeft: 'Ready',
        upvotes: 123,
        designer: 'UrbanEdge',
        type: 'Hoodie',
        style: 'Streetwear'
      }
    ]
  },
  {
    id: '3',
    title: 'Last Call',
    items: [
      {
        id: '3',
        title: 'Vintage Blazer Collection',
        imageUrl: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=200&h=300&fit=crop',
        progress: 95,
        timeLeft: '12 hours',
        upvotes: 567,
        designer: 'RetroChic',
        type: 'Blazer',
        style: 'Vintage'
      }
    ]
  },
  {
    id: '4',
    title: 'Last Season',
    items: [
      {
        id: '4',
        title: 'Minimalist Summer Dress',
        imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=200&h=300&fit=crop',
        progress: 45,
        timeLeft: '5 days',
        upvotes: 189,
        designer: 'CleanLines',
        type: 'Dress',
        style: 'Minimalist'
      }
    ]
  }
];

const COLUMN_COUNT = 2;
const ITEM_WIDTH = (width - 40) / COLUMN_COUNT;

export default function ExplorePage() {
  const [searchQuery, setSearchQuery] = useState('');
  
  const themeStyles = useMemo(() => ({
    categoryItem: {
      borderColor: activeTheme.colors.border,
    },
    categoryItemTitle: {
      color: activeTheme.colors.text,
    },
    itemStyle: {
      backgroundColor: activeTheme.colors.border,
    },
    filtersContainer: {
      backgroundColor: activeTheme.colors.background,
    },
    filtersTitle: {
      color: activeTheme.colors.text,
    },
    filterSectionTitle: {
      color: activeTheme.colors.text,
    },
    filterOption: {
      borderColor: activeTheme.colors.border,
    },
    activitySectionTitle: {
      color: activeTheme.colors.text,
    },
    activityItem: {
      borderColor: activeTheme.colors.border,
    },
    activityItemTitle: {
      color: activeTheme.colors.text,
    },
    categoryTitle: {
      color: activeTheme.colors.text,
    },
  }), []);
  const [activeTab, setActiveTab] = useState<'discover' | 'trendy' | 'activity'>('discover');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const { viewPost, viewUserProfile } = usePostNavigation();

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleTabPress = (tab: 'discover' | 'trendy' | 'activity') => {
    setActiveTab(tab);
  };

  // Filter posts based on search query
  const filteredPosts = posts.filter(post => {
    const matchesSearch = searchQuery === '' || 
      post.caption.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesSearch;
  });

  const renderGridItem = ({ item, index }) => {
    const user = getUserById(item.userId);
    if (!user) return null;
    
    // Stagger the heights for a Pinterest-like layout
    const isEven = index % 2 === 0;
    const itemHeight = isEven ? ITEM_WIDTH * 1.2 : ITEM_WIDTH * 1.4;
    
    return (
      <TouchableOpacity 
        style={[styles.gridItem, { height: itemHeight }]}
        onPress={() => viewPost(item)}
      >
        <Image 
          source={{ uri: item.imageUrl }} 
          style={styles.gridItemImage} 
        />
        
        {/* Upvote Button - Positioned at top edge per design spec */}
        <TouchableOpacity 
          style={styles.upvoteButton}
          onPress={() => console.log('Upvote:', item.id)}
        >
          <ArrowBigUp size={16} color="white" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderActivityItem = (item, section) => (
    <TouchableOpacity style={styles.activityItem}>
      <ExpoImage
        source={{ uri: item.imageUrl }}
        style={styles.activityItemImage}
        contentFit="cover"
      />
      <View style={styles.activityItemInfo}>
        <Text style={styles.activityItemTitle}>{item.title}</Text>
        <Text style={styles.activityItemDesigner}>by {item.designer}</Text>
        
        <MoqBar
          progress={item.progress}
          timeLeft={item.timeLeft}
          upvotes={item.upvotes}
          urgent={item.timeLeft.includes('hour') || item.timeLeft.includes('1 day')}
        />
      </View>
    </TouchableOpacity>
  );

  const renderCategoryItem = (item) => (
    <TouchableOpacity style={styles.categoryItem}>
      <ExpoImage
        source={{ uri: item.imageUrl }}
        style={styles.categoryItemImage}
        contentFit="cover"
      />
      <View style={styles.categoryItemInfo}>
        <Text style={styles.categoryItemTitle}>{item.title}</Text>
        <Text style={styles.categoryItemDesigner}>by {item.designer}</Text>
        
        <MoqBar
          progress={item.progress}
          timeLeft={item.timeLeft}
          upvotes={item.upvotes}
          urgent={item.timeLeft.includes('hour') || item.timeLeft.includes('1 day')}
        />
        
        <View style={styles.categoryItemMeta}>
          <View style={styles.itemType}>
            <Text style={styles.itemTypeText}>{item.type}</Text>
          </View>
          <View style={styles.itemStyle}>
            <Text style={styles.itemStyleText}>{item.style}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'discover' && styles.activeTab]}
          onPress={() => handleTabPress('discover')}
        >
          <Text style={[styles.tabText, activeTab === 'discover' && styles.activeTabText]}>
            Discover
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'trendy' && styles.activeTab]}
          onPress={() => handleTabPress('trendy')}
        >
          <Text style={[styles.tabText, activeTab === 'trendy' && styles.activeTabText]}>
            🔥 Trendy
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'activity' && styles.activeTab]}
          onPress={() => handleTabPress('activity')}
        >
          <Text style={[styles.tabText, activeTab === 'activity' && styles.activeTabText]}>
            Your Activity
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar - Moved below tabs per design spec */}
      <View style={styles.searchHeader}>
        <SearchBar 
          value={searchQuery}
          onChangeText={handleSearch}
          placeholder="Search fashion, designers, styles..."
        />
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Filter size={20} color="#1F2937" />
        </TouchableOpacity>
      </View>

      {/* Tab Content */}
      {activeTab === 'discover' && (
        <FlatList
          data={filteredPosts}
          renderItem={({ item, index }) => {
            // Add category separator every 6 items as a single-column text tile
            if (index > 0 && index % 6 === 0) {
              const categoryIndex = Math.floor(index / 6);
              const categories = ['Streetwear', 'Minimalist', 'Vintage', 'Eco-Friendly', 'Artistic'];
              const category = categories[categoryIndex % categories.length];
              
              return (
                <View style={styles.categorySeparatorContainer}>
                  <View style={styles.categorySeparator}>
                    <Text style={styles.categorySeparatorText}>{category}</Text>
                  </View>
                </View>
              );
            }
            return renderGridItem({ item, index });
          }}
          keyExtractor={(item, index) => `item-${item.id}-${index}`}
          numColumns={COLUMN_COUNT}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.gridContainer}
        />
      )}

      {activeTab === 'trendy' && (
        <FlatList
          data={mockCategories}
          renderItem={({ item }) => (
            <View key={item.id} style={styles.categorySection}>
              <View style={styles.categoryHeader}>
                <Text style={styles.categoryTitle}>{item.title}</Text>
                <TouchableOpacity>
                  <ChevronRight size={16} color="#8B5CF6" />
                </TouchableOpacity>
              </View>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryItemsContainer}
              >
                {item.items.map((item) => (
                  <View key={item.id} style={styles.categoryItemWrapper}>
                    {renderCategoryItem(item)}
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.gridContainer}
        />
      )}

      {activeTab === 'activity' && (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Current Pre-orders */}
          <View style={styles.activitySection}>
            <View style={styles.activitySectionHeader}>
              <ShoppingBag size={20} color="#8B5CF6" />
              <Text style={styles.activitySectionTitle}>Current Pre-orders</Text>
            </View>
            {mockYourActivity.currentPreOrders.map((item) => (
              <View key={item.id}>
                {renderActivityItem(item, 'preorders')}
              </View>
            ))}
          </View>

          {/* Must Have */}
          <View style={styles.activitySection}>
            <View style={styles.activitySectionHeader}>
              <Heart size={20} color="#ef4444" />
              <Text style={styles.activitySectionTitle}>Must Have</Text>
            </View>
            {mockYourActivity.mustHave.map((item) => (
              <View key={item.id}>
                {renderActivityItem(item, 'musthave')}
              </View>
            ))}
          </View>

          {/* Ready for Pre-order */}
          <View style={styles.activitySection}>
            <View style={styles.activitySectionHeader}>
              <Star size={20} color="#FFD700" />
              <Text style={styles.activitySectionTitle}>Ready for Pre-order</Text>
            </View>
            {mockYourActivity.readyForPreOrder.map((item) => (
              <View key={item.id}>
                {renderActivityItem(item, 'ready')}
              </View>
            ))}
          </View>

          {/* All Your Upvoted Items */}
          <View style={styles.activitySection}>
            <View style={styles.activitySectionHeader}>
              <Award size={20} color="#8B5CF6" />
              <Text style={styles.activitySectionTitle}>All Your Upvoted Items</Text>
            </View>
            {mockYourActivity.upvotedItems.map((item) => (
              <View key={item.id}>
                {renderActivityItem(item, 'upvoted')}
              </View>
            ))}
          </View>
        </ScrollView>
      )}

      {/* Filters Modal */}
      <Modal
        visible={showFilters}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={styles.filtersContainer}>
          <View style={styles.filtersHeader}>
            <Text style={styles.filtersTitle}>Filters</Text>
            <TouchableOpacity onPress={() => setShowFilters(false)}>
              <X size={24} color="#1F2937" />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.filtersContent}>
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Lifecycle Status</Text>
              {['Almost Finished', 'Buy Now', 'Last Call', 'Last Season'].map((status) => (
                <TouchableOpacity
                  key={status}
                  style={[
                    styles.filterOption,
                    selectedCategory === status && styles.filterOptionSelected
                  ]}
                  onPress={() => setSelectedCategory(selectedCategory === status ? null : status)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedCategory === status && styles.filterOptionTextSelected
                  ]}>
                    {status}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Clothing Items</Text>
              {['T-Shirts', 'Hoodies', 'Jackets', 'Dresses', 'Pants', 'Shorts', 'Skirts', 'Shoes', 'Bags', 'Accessories'].map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.filterOption,
                    selectedCategory === item && styles.filterOptionSelected
                  ]}
                  onPress={() => setSelectedCategory(selectedCategory === item ? null : item)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedCategory === item && styles.filterOptionTextSelected
                  ]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Style</Text>
              {['Chic', 'Sporty', 'Vintage', 'Streetwear', 'Minimalist', 'Bohemian', 'Luxury', 'Casual', 'Formal', 'Avant-garde'].map((style) => (
                <TouchableOpacity
                  key={style}
                  style={[
                    styles.filterOption,
                    selectedCategory === style && styles.filterOptionSelected
                  ]}
                  onPress={() => setSelectedCategory(selectedCategory === style ? null : style)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedCategory === style && styles.filterOptionTextSelected
                  ]}>
                    {style}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Colors</Text>
              {['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Pink', 'Purple', 'Orange', 'Brown', 'Gray', 'Multi-color'].map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.filterOption,
                    selectedCategory === color && styles.filterOptionSelected
                  ]}
                  onPress={() => setSelectedCategory(selectedCategory === color ? null : color)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedCategory === color && styles.filterOptionTextSelected
                  ]}>
                    {color}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Theme & Vibe</Text>
              {['Summer', 'Winter', 'Spring', 'Fall', 'Beach', 'Mountain', 'Urban', 'Rural', 'Festival', 'Work', 'Party', 'Relaxed'].map((theme) => (
                <TouchableOpacity
                  key={theme}
                  style={[
                    styles.filterOption,
                    selectedCategory === theme && styles.filterOptionSelected
                  ]}
                  onPress={() => setSelectedCategory(selectedCategory === theme ? null : theme)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedCategory === theme && styles.filterOptionTextSelected
                  ]}>
                    {theme}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Accessories</Text>
              {['Hats', 'Sunglasses', 'Jewelry', 'Watches', 'Belts', 'Scarves', 'Gloves', 'Socks', 'Ties', 'Pins', 'Patches'].map((accessory) => (
                <TouchableOpacity
                  key={accessory}
                  style={[
                    styles.filterOption,
                    selectedCategory === accessory && styles.filterOptionSelected
                  ]}
                  onPress={() => setSelectedCategory(selectedCategory === accessory ? null : accessory)}
                >
                  <Text style={[
                    styles.filterOptionText,
                    selectedCategory === accessory && styles.filterOptionTextSelected
                  ]}>
                    {accessory}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#8B5CF6',
  },
  tabText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6B7280',
  },
  activeTabText: {
    color: '#8B5CF6',
    fontWeight: '600',
  },
  gridContainer: {
    padding: 8,
  },
  gridItem: {
    flex: 1,
    margin: 4,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F9FAFB',
    elevation: 2,
    boxShadow: '0px 1px 2px rgba(0, 0, 0, 0.1)',
  },
  gridItemImage: {
    width: '100%',
    height: '100%',
  },
  userInfoOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 8,
    padding: 8,
  },
  userAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  upvoteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 20,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categorySeparatorContainer: {
    width: '100%',
    paddingHorizontal: 8,
    marginVertical: 4,
  },
  categorySeparator: {
    width: ITEM_WIDTH,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'transparent',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4C1D95',
    alignSelf: 'flex-start',
  },
  categorySeparatorText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4C1D95', // Dark purple brand variant per design spec
    textAlign: 'left',
    letterSpacing: 0.5,
  },
  // Activity Section Styles
  activitySection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  activitySectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  activitySectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  activityItem: {
    flexDirection: 'row',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  activityItemImage: {
    width: 80,
    height: 120,
    borderRadius: 8,
    marginRight: 12,
  },
  activityItemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  activityItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  activityItemDesigner: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  // Category Section Styles
  categorySection: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  categoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  categoryItemsContainer: {
    paddingRight: 16,
  },
  categoryItemWrapper: {
    width: 200,
    marginRight: 12,
  },
  categoryItem: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  categoryItemImage: {
    width: '100%',
    height: 150,
  },
  categoryItemInfo: {
    padding: 12,
  },
  categoryItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  categoryItemDesigner: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 8,
  },
  categoryItemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 8,
  },
  itemType: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  itemTypeText: {
    fontSize: 10,
    fontWeight: '500',
    color: 'white',
  },
  itemStyle: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  itemStyleText: {
    fontSize: 10,
    fontWeight: '500',
    color: '#6B7280',
  },
  // Filters Modal Styles
  filtersContainer: {
    flex: 1,
  },
  filtersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filtersTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  filtersContent: {
    flex: 1,
    padding: 16,
  },
  filterSection: {
    marginBottom: 24,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  filterOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  filterOptionSelected: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  filterOptionText: {
    fontSize: 16,
  },
  filterOptionTextSelected: {
    color: 'white',
    fontWeight: '500',
  },
});