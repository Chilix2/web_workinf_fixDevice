import React, { useState, useEffect } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Search, X, Filter } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { activeTheme } from '../../constants/themes';
import SearchSuggestions from '../search/SearchSuggestions';

type SearchBarProps = {
  onSearch: (query: string) => void;
  placeholder?: string;
  showSuggestions?: boolean;
  recentSearches?: string[];
  trendingSearches?: string[];
  showFilterButton?: boolean;
  onFilterPress?: () => void;
};

const SearchBar: React.FC<SearchBarProps> = ({ 
  onSearch, 
  placeholder = 'Search designs, designers, trends...',
  showSuggestions = true,
  recentSearches = [],
  trendingSearches = [
    'summer dresses', 'casual tops', 'designer jeans',
    'evening wear', 'streetwear', 'vintage style'
  ],
  showFilterButton = false,
  onFilterPress
}) => {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [showSuggestionsDropdown, setShowSuggestionsDropdown] = useState(false);
  const [suggestions, setSuggestions] = useState<Array<{id: string, text: string, displayText?: string, type: 'suggestion' | 'recent' | 'trending', imageUrl?: string, isUser?: boolean, isDesigner?: boolean, avatar?: string, userId?: string, userData?: any}>>([]);

  // Fashion-specific auto-complete suggestions with enhanced data
  const fashionSuggestions = [
    { text: 'summer dresses', imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=100&h=100&fit=crop' },
    { text: 'winter coats', imageUrl: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=100&h=100&fit=crop' },
    { text: 'casual tops', imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100&h=100&fit=crop' },
    { text: 'formal wear', imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
    { text: 'designer jeans', imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=100&h=100&fit=crop' },
    { text: 'vintage style', imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=100&h=100&fit=crop' },
    { text: 'streetwear', imageUrl: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=100&h=100&fit=crop' },
    { text: 'sustainable fashion', imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=100&h=100&fit=crop' },
    { text: 'evening gowns', imageUrl: 'https://images.unsplash.com/photo-1566479179817-c0f6e7b8b0e0?w=100&h=100&fit=crop' },
    { text: 'party dresses', imageUrl: 'https://images.unsplash.com/photo-1544957992-20349e4a0b5a?w=100&h=100&fit=crop' },
    { text: 'office wear', imageUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop' },
    { text: 'weekend casual', imageUrl: 'https://images.unsplash.com/photo-1506629905607-d9c36e0b3c0d?w=100&h=100&fit=crop' }
  ];

  // Import real user/designer data
  const { mockUsers, mockDesigners } = require('../../constants/mockUserSearchData');
  
  // Convert real user data to suggestion format
  const userSuggestions = [
    ...mockUsers.map(user => ({
      text: `@${user.username}`,
      displayText: user.name,
      avatar: user.avatar,
      isUser: !user.isDesigner, // Use actual isDesigner flag from data
      isDesigner: user.isDesigner, // Use actual isDesigner flag from data
      userId: user.id,
      userData: user
    })),
    ...mockDesigners.map(designer => ({
      text: `@${designer.username}`,
      displayText: designer.name,
      avatar: designer.avatar,
      isUser: !designer.isDesigner, // Use actual isDesigner flag from data
      isDesigner: designer.isDesigner, // Use actual isDesigner flag from data
      userId: designer.id,
      userData: designer
    }))
  ];

  useEffect(() => {
    if (query.length > 0) {
      // Filter fashion suggestions based on query - prioritize clothes
      const filtered = fashionSuggestions
        .filter(s => s.text.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 8) // More fashion suggestions since we sell clothes
        .map((item, index) => ({
          id: `suggestion_${index}`,
          text: item.text,
          type: 'suggestion' as const,
          imageUrl: item.imageUrl
        }));

      // Filter user/designer suggestions (search username and display name)
      const userFiltered = userSuggestions
        .filter(s => 
          s.text.toLowerCase().includes(query.toLowerCase()) || 
          s.displayText.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, 3) // Fewer user results to prioritize clothes
        .map((item, index) => ({
          id: `user_${index}`,
          text: item.text,
          displayText: item.displayText,
          type: 'suggestion' as const,
          avatar: item.avatar,
          isUser: item.isUser,
          isDesigner: item.isDesigner,
          userId: item.userId,
          userData: item.userData
        }));

      const allSuggestions = [...filtered, ...userFiltered];
      setSuggestions(allSuggestions);
    } else {
      // When no query, show popular suggestions and trending users - prioritize clothes
      const popularSuggestions = fashionSuggestions
        .slice(0, 6) // Show more popular fashion items since we sell clothes
        .map((item, index) => ({
          id: `popular_${index}`,
          text: item.text,
          type: 'suggestion' as const,
          imageUrl: item.imageUrl
        }));

      const popularUsers = userSuggestions
        .slice(0, 3) // Show fewer users to prioritize clothes
        .map((item, index) => ({
          id: `popular_user_${index}`,
          text: item.text,
          displayText: item.displayText,
          type: 'suggestion' as const,
          avatar: item.avatar,
          isUser: item.isUser,
          isDesigner: item.isDesigner,
          userId: item.userId,
          userData: item.userData
        }));

      const defaultSuggestions = [...popularSuggestions, ...popularUsers];
      setSuggestions(defaultSuggestions);
    }
    
    // Don't automatically show/hide dropdown here - let focus/blur handle it
  }, [query, showSuggestions, recentSearches.length, trendingSearches.length]);

  const handleClear = () => {
    setQuery('');
    onSearch('');
    setShowSuggestionsDropdown(false);
  };

  const handleSearch = () => {
    if (query.trim()) {
      onSearch(query.trim());
      setShowSuggestionsDropdown(false);
    }
  };

  const handleSuggestionSelect = (suggestion: string, suggestionData?: any) => {
    console.log('Suggestion selected:', suggestion, suggestionData);
    
    // Regular search suggestion - show in search feed
    setQuery(suggestion);
    onSearch(suggestion);
    setShowSuggestionsDropdown(false);
  };

  const handleUserSelect = (userData: any) => {
    console.log('User/Designer selected for routing:', userData);
    
    // Validate user data exists
    if (!userData || !userData.id || !userData.username) {
      console.error('Invalid user data for routing:', userData);
      // Show error or do nothing - don't route to unknown user
      return;
    }
    
    try {
      // Route to user/designer profile based on isDesigner flag
      if (userData.isDesigner === true) {
        console.log(`Routing to designer profile: ${userData.username} (${userData.id})`);
        router.push(`/(creator)/designer/${userData.id}`);
      } else if (userData.isDesigner === false) {
        console.log(`Routing to user profile: ${userData.username} (${userData.id})`);
        router.push(`/(creator)/user/${userData.id}`);
      } else {
        console.error('User data missing isDesigner flag:', userData);
        return;
      }
      
      // Clear search and close dropdown only on successful routing
      setQuery('');
      setShowSuggestionsDropdown(false);
    } catch (error) {
      console.error('Error routing to user profile:', error);
      // Don't clear search on error
    }
  };

  const handleTextChange = (text: string) => {
    setQuery(text);
    
    // Don't trigger search while typing - only show suggestions
    // Search will be triggered on submit or suggestion selection
    
    // Debug log to verify auto-complete is working
    console.log('SearchBar: Text changed to:', text, 'Suggestions visible:', showSuggestionsDropdown);
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Search size={20} color={activeTheme.colors.subtext} />
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={activeTheme.colors.subtext}
          value={query}
          onChangeText={handleTextChange}
          onSubmitEditing={handleSearch}
          onFocus={() => {
            // Show dropdown immediately when search bar is touched
            if (showSuggestions) {
              setShowSuggestionsDropdown(true);
            }
          }}
          onBlur={() => {
            // Delay hiding to allow suggestion selection
            setTimeout(() => setShowSuggestionsDropdown(false), 150);
          }}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={handleClear}>
            <X size={20} color={activeTheme.colors.subtext} />
          </TouchableOpacity>
        )}
        
        {/* Filter Button */}
        {showFilterButton && (
          <TouchableOpacity 
            style={styles.filterButton}
            onPress={onFilterPress}
          >
            <Filter size={18} color={activeTheme.colors.primary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Search Suggestions Dropdown */}
      {showSuggestionsDropdown && (
        <SearchSuggestions
          suggestions={suggestions}
          recentSearches={recentSearches}
          trendingSearches={trendingSearches}
          onSelect={handleSuggestionSelect}
          onUserSelect={handleUserSelect}
          onClearRecent={() => {/* TODO: Implement clear recent searches */}}
          searchQuery={query}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    position: 'relative',
    zIndex: 999999, // Match SearchSuggestions ultra-high z-index
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: activeTheme.colors.card,
    borderRadius: 20,
    paddingHorizontal: 15,
    height: 44,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: activeTheme.colors.text,
  },
  filterButton: {
    marginLeft: 8,
    padding: 4,
  },
});

export default SearchBar;