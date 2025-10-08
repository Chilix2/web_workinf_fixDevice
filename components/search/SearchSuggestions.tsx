import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Dimensions,
} from 'react-native';
import { Search, Clock, TrendingUp, User, Palette } from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';

const { height: screenHeight } = Dimensions.get('window');

interface SearchSuggestion {
  id: string;
  text: string;
  displayText?: string; // Display name for users/designers
  type: 'suggestion' | 'recent' | 'trending';
  imageUrl?: string; // For search result preview images
  isUser?: boolean; // For user/designer results
  isDesigner?: boolean; // For designer results
  avatar?: string; // User/designer avatar
  userId?: string; // User/designer ID for routing
  userData?: any; // Full user/designer data
}

interface SearchSuggestionsProps {
  suggestions: SearchSuggestion[];
  recentSearches: string[];
  trendingSearches: string[];
  onSelect: (suggestion: string, suggestionData?: SearchSuggestion) => void;
  onUserSelect?: (userData: any) => void;
  onClearRecent?: () => void;
  searchQuery?: string; // To determine if we're showing search results or popular items
}

const SearchSuggestions: React.FC<SearchSuggestionsProps> = ({
  suggestions,
  recentSearches,
  trendingSearches,
  onSelect,
  onUserSelect,
  onClearRecent,
  searchQuery = '',
}) => {
  const renderSuggestionItem = (item: SearchSuggestion) => {
    const getIcon = () => {
      // User/Designer Avatar
      if (item.avatar && (item.isUser || item.isDesigner)) {
        return (
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: item.avatar }} 
              style={[
                styles.suggestionAvatar,
                item.isDesigner ? styles.designerAvatar : styles.userAvatar
              ]} 
            />
            {item.isDesigner && (
              <View style={styles.designerIndicator}>
                <Palette size={12} color="white" />
              </View>
            )}
          </View>
        );
      }
      
      // Search Result Preview Image
      if (item.imageUrl && item.type === 'suggestion') {
        return (
          <View style={styles.imageContainer}>
            <Image 
              source={{ uri: item.imageUrl }} 
              style={styles.suggestionImage} 
            />
          </View>
        );
      }
      
      // Default Icons with proper container sizing
      switch (item.type) {
        case 'recent':
          return (
            <View style={styles.iconContainer}>
              <Clock size={20} color={activeTheme.colors.subtext} />
            </View>
          );
        case 'trending':
          return (
            <View style={styles.iconContainer}>
              <TrendingUp size={20} color={activeTheme.colors.primary} />
            </View>
          );
        default:
          return (
            <View style={styles.iconContainer}>
              <Search size={20} color={activeTheme.colors.subtext} />
            </View>
          );
      }
    };

    return (
      <TouchableOpacity
        key={item.id}
        style={styles.suggestionItem}
        onPress={() => {
          // Route users/designers to profiles, everything else to search
          if ((item.isUser || item.isDesigner) && item.userData && onUserSelect) {
            onUserSelect(item.userData);
          } else {
            onSelect(item.text, item);
          }
        }}
        activeOpacity={0.7}
      >
        <View style={styles.suggestionIcon}>
          {getIcon()}
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.suggestionText}>
            {item.displayText || item.text}
          </Text>
          {item.displayText && item.text !== item.displayText && (
            <Text style={styles.usernameText}>{item.text}</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // Separate suggestions by category
  const topSuggestions = suggestions.filter(s => !s.isUser && !s.isDesigner); // Fashion items
  const userSuggestions = suggestions.filter(s => s.isUser);
  const designerSuggestions = suggestions.filter(s => s.isDesigner);
  
  const recentSuggestions = recentSearches.slice(0, 3).map((search, index) => ({
    id: `recent_${index}`,
    text: search,
    type: 'recent' as const,
  }));
  
  const trendingSuggestions = trendingSearches.slice(0, 5).map((search, index) => ({
    id: `trending_${index}`,
    text: search,
    type: 'trending' as const,
  }));

  // Check if we have any content to show
  const hasContent = topSuggestions.length > 0 || userSuggestions.length > 0 || 
                    designerSuggestions.length > 0 || recentSuggestions.length > 0 || 
                    trendingSuggestions.length > 0;

  if (!hasContent) return null;

  return (
    <View style={styles.container}>
        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        {/* All suggestions without categories - Instagram style, clothes first */}
        {topSuggestions.map(renderSuggestionItem)}
        {designerSuggestions.map(renderSuggestionItem)}
        {userSuggestions.map(renderSuggestionItem)}
        {recentSuggestions.map(renderSuggestionItem)}
        {trendingSuggestions.map(renderSuggestionItem)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60, // Fixed position from top of screen (below search bar)
    left: 15, // Account for SearchBar container padding
    width: 274, // Exactly 274px width as requested
    height: screenHeight - 60, // Full screen height minus search bar area
    backgroundColor: '#ffffff',
    borderRadius: responsiveSize(12),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 100, // Maximum elevation for Android to overlay navigation
    zIndex: 999999, // Ultra-high z-index to ensure it appears above navigation bars
  },
  scrollView: {
    flex: 1,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(16), // Proper padding for 275px container
    paddingVertical: responsiveSize(16), // Increased padding for larger icons
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    minHeight: responsiveSize(64), // Ensure consistent height for 40px icons + padding
  },
  suggestionIcon: {
    marginRight: responsiveSize(12),
    width: responsiveSize(40), // Match PostCard avatar size (AvatarSize.SMALL)
    height: responsiveSize(40), // Match PostCard avatar size (AvatarSize.SMALL)
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  suggestionText: {
    fontSize: responsiveSize(16), // Match input text size
    color: activeTheme.colors.text,
    fontWeight: '500',
    lineHeight: responsiveSize(20), // Match input line height for vertical alignment
  },
  usernameText: {
    fontSize: responsiveSize(14),
    color: activeTheme.colors.subtext,
    fontWeight: '400',
    marginTop: responsiveSize(2),
  },
  // Enhanced icon containers
  avatarContainer: {
    width: responsiveSize(40), // Match PostCard avatar size
    height: responsiveSize(40), // Match PostCard avatar size
    position: 'relative',
  },
  suggestionAvatar: {
    width: responsiveSize(40), // Match PostCard avatar size
    height: responsiveSize(40), // Match PostCard avatar size
    backgroundColor: '#f3f4f6',
  },
  userAvatar: {
    borderRadius: responsiveSize(20), // Circular for users (40/2 = 20)
  },
  designerAvatar: {
    borderRadius: responsiveSize(8), // Rounded square for designers (same as PostCard)
  },
  designerIndicator: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: responsiveSize(16), // Larger indicator for 40px avatar
    height: responsiveSize(16), // Larger indicator for 40px avatar
    borderRadius: responsiveSize(8),
    backgroundColor: activeTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  imageContainer: {
    width: responsiveSize(40), // Match avatar size for consistency
    height: responsiveSize(40), // Match avatar size for consistency
    borderRadius: responsiveSize(8), // Larger border radius for bigger image
    overflow: 'hidden',
  },
  suggestionImage: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f3f4f6',
  },
  iconContainer: {
    width: responsiveSize(40), // Match avatar size for consistency
    height: responsiveSize(40), // Match avatar size for consistency
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.08)', // Light purple background
    borderRadius: responsiveSize(20), // Circular background
  },
});

export default SearchSuggestions;

