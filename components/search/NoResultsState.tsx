import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { Search, Filter, TrendingUp } from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';

interface NoResultsStateProps {
  query: string;
  hasFilters?: boolean;
  onClearFilters?: () => void;
  onClearSearch?: () => void;
  onSuggestionPress?: (suggestion: string) => void;
  suggestions?: string[];
}

const defaultSuggestions = [
  'summer dresses',
  'casual tops',
  'designer jeans',
  'evening wear',
  'streetwear',
  'vintage style',
  'sustainable fashion',
  'luxury brands',
];

const NoResultsState: React.FC<NoResultsStateProps> = ({
  query,
  hasFilters = false,
  onClearFilters,
  onClearSearch,
  onSuggestionPress,
  suggestions = defaultSuggestions,
}) => {
  return (
    <View style={styles.container}>
      {/* No Results Icon */}
      <View style={styles.iconContainer}>
        <Search size={48} color={activeTheme.colors.subtext} />
      </View>

      {/* Main Message */}
      <Text style={styles.title}>
        No results found
      </Text>
      
      <Text style={styles.subtitle}>
        We couldn't find anything for "{query}"
      </Text>

      {/* Suggestions */}
      <View style={styles.suggestionsContainer}>
        <Text style={styles.suggestionsTitle}>Try these suggestions:</Text>
        
        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          {hasFilters && onClearFilters && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={onClearFilters}
              activeOpacity={0.7}
            >
              <Filter size={16} color={activeTheme.colors.primary} />
              <Text style={styles.actionButtonText}>Clear Filters</Text>
            </TouchableOpacity>
          )}
          
          {onClearSearch && (
            <TouchableOpacity
              style={styles.actionButton}
              onPress={onClearSearch}
              activeOpacity={0.7}
            >
              <Search size={16} color={activeTheme.colors.primary} />
              <Text style={styles.actionButtonText}>Clear Search</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Search Suggestions */}
        <View style={styles.tipsContainer}>
          <Text style={styles.tipsTitle}>Search tips:</Text>
          <View style={styles.tipsList}>
            <Text style={styles.tipItem}>• Check your spelling</Text>
            <Text style={styles.tipItem}>• Try more general terms</Text>
            <Text style={styles.tipItem}>• Use fewer filters</Text>
            <Text style={styles.tipItem}>• Try different keywords</Text>
          </View>
        </View>

        {/* Popular Searches */}
        <View style={styles.popularSearches}>
          <View style={styles.popularHeader}>
            <TrendingUp size={16} color={activeTheme.colors.primary} />
            <Text style={styles.popularTitle}>Popular searches:</Text>
          </View>
          
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestionsScroll}
          >
            {suggestions.slice(0, 6).map((suggestion, index) => (
              <TouchableOpacity
                key={index}
                style={styles.suggestionChip}
                onPress={() => onSuggestionPress?.(suggestion)}
                activeOpacity={0.7}
              >
                <Text style={styles.suggestionChipText}>{suggestion}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: responsiveSize(32),
    paddingVertical: responsiveSize(40),
    minHeight: responsiveSize(400),
  },
  iconContainer: {
    width: responsiveSize(80),
    height: responsiveSize(80),
    borderRadius: responsiveSize(40),
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: responsiveSize(24),
  },
  title: {
    fontSize: responsiveSize(24),
    fontWeight: '700',
    color: activeTheme.colors.text,
    textAlign: 'center',
    marginBottom: responsiveSize(8),
  },
  subtitle: {
    fontSize: responsiveSize(16),
    color: activeTheme.colors.subtext,
    textAlign: 'center',
    marginBottom: responsiveSize(32),
    lineHeight: responsiveSize(22),
  },
  suggestionsContainer: {
    width: '100%',
    alignItems: 'center',
  },
  suggestionsTitle: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: responsiveSize(16),
  },
  actionButtons: {
    flexDirection: 'row',
    gap: responsiveSize(12),
    marginBottom: responsiveSize(24),
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(16),
    paddingVertical: responsiveSize(10),
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderRadius: responsiveSize(20),
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  actionButtonText: {
    fontSize: responsiveSize(14),
    fontWeight: '500',
    color: activeTheme.colors.primary,
    marginLeft: responsiveSize(6),
  },
  tipsContainer: {
    width: '100%',
    marginBottom: responsiveSize(24),
  },
  tipsTitle: {
    fontSize: responsiveSize(16),
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: responsiveSize(12),
    textAlign: 'center',
  },
  tipsList: {
    alignItems: 'flex-start',
  },
  tipItem: {
    fontSize: responsiveSize(14),
    color: activeTheme.colors.subtext,
    marginBottom: responsiveSize(4),
    lineHeight: responsiveSize(20),
  },
  popularSearches: {
    width: '100%',
  },
  popularHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: responsiveSize(12),
  },
  popularTitle: {
    fontSize: responsiveSize(16),
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginLeft: responsiveSize(6),
  },
  suggestionsScroll: {
    paddingHorizontal: responsiveSize(16),
  },
  suggestionChip: {
    paddingHorizontal: responsiveSize(16),
    paddingVertical: responsiveSize(8),
    backgroundColor: activeTheme.colors.card,
    borderRadius: responsiveSize(16),
    marginRight: responsiveSize(8),
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  suggestionChipText: {
    fontSize: responsiveSize(14),
    color: activeTheme.colors.text,
    fontWeight: '500',
  },
});

export default NoResultsState;







