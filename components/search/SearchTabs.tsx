import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';

export type SearchTabType = 'top' | 'users' | 'designers';

interface SearchTab {
  id: SearchTabType;
  label: string;
  count?: number;
}

interface SearchTabsProps {
  activeTab: SearchTabType;
  onTabChange: (tab: SearchTabType) => void;
  searchQuery?: string;
  resultCounts?: Record<SearchTabType, number>;
}

const SearchTabs: React.FC<SearchTabsProps> = ({
  activeTab,
  onTabChange,
  searchQuery,
  resultCounts = { top: 0, users: 0, designers: 0 }
}) => {
  const tabs: SearchTab[] = [
    { id: 'top', label: 'Top', count: resultCounts.top },
    { id: 'users', label: 'Users', count: resultCounts.users },
    { id: 'designers', label: 'Designers', count: resultCounts.designers },
  ];

  const renderTab = (tab: SearchTab) => {
    const isActive = activeTab === tab.id;
    
    return (
      <TouchableOpacity
        key={tab.id}
        style={[
          styles.tab,
          isActive && styles.activeTab
        ]}
        onPress={() => onTabChange(tab.id)}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.tabText,
          isActive && styles.activeTabText
        ]}>
          {tab.label}
        </Text>
        
        {/* Show count if available and searching */}
        {searchQuery && tab.count !== undefined && tab.count > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {tab.count > 999 ? '999+' : tab.count}
            </Text>
          </View>
        )}
        
        {/* Active tab indicator */}
        {isActive && <View style={styles.activeIndicator} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContainer}
      >
        {tabs.map(renderTab)}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  tabsContainer: {
    paddingHorizontal: responsiveSize(20),
    alignItems: 'center',
  },
  tab: {
    paddingHorizontal: responsiveSize(16),
    paddingVertical: responsiveSize(12),
    marginRight: responsiveSize(24),
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeTab: {
    // Active tab styling handled by indicator
  },
  tabText: {
    fontSize: responsiveSize(16),
    fontWeight: '500',
    color: '#6b7280',
  },
  activeTabText: {
    color: '#111827',
    fontWeight: '600',
  },
  countBadge: {
    marginLeft: responsiveSize(6),
    backgroundColor: activeTheme.colors.primary,
    borderRadius: responsiveSize(10),
    paddingHorizontal: responsiveSize(6),
    paddingVertical: responsiveSize(2),
    minWidth: responsiveSize(20),
    alignItems: 'center',
  },
  countText: {
    fontSize: responsiveSize(11),
    fontWeight: '600',
    color: '#ffffff',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    left: responsiveSize(16),
    right: responsiveSize(16),
    height: 2,
    backgroundColor: '#111827',
    borderRadius: 1,
  },
});

export default SearchTabs;





