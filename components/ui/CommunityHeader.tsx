import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ShoppingCart, Trophy } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';
import { formatSocialNumber } from '../../utils/formatters';

interface CommunityHeaderProps {
  activeTab: string;
  onTabPress: (tab: string) => void;
  onBasketPress?: () => void;
  basketItemCount?: number;
}

export default function CommunityHeader({ activeTab, onTabPress, onBasketPress, basketItemCount = 0 }: CommunityHeaderProps) {
  const insets = useSafeAreaInsets();

  const themeStyles = useMemo(() => ({
    container: {
      backgroundColor: activeTheme.colors.background,
      borderBottomColor: activeTheme.colors.border,
    },
    title: {
      color: activeTheme.colors.text,
    },
    dcBalance: {
      backgroundColor: activeTheme.colors.card,
    },
    dcAmount: {
      color: activeTheme.colors.text,
    },
    basketBadge: {
      backgroundColor: activeTheme.colors.primary,
    },
    activeTab: {
      backgroundColor: activeTheme.colors.primary,
    },
    inactiveTabText: {
      color: activeTheme.colors.text,
    },
  }), []);

  return (
    <View style={[styles.container, themeStyles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Text style={[styles.title, themeStyles.title]}>Community</Text>
          
          <View style={styles.rightIcons}>
            {/* DC Balance */}
            <TouchableOpacity style={styles.dcBalance}>
              <Trophy size={16} color="#DA972E" />
              <Text style={styles.dcAmount}>{formatSocialNumber(1250)} DC</Text>
            </TouchableOpacity>
            
            {/* Shopping Basket */}
            <TouchableOpacity style={styles.basketButton} onPress={onBasketPress}>
              <ShoppingCart size={24} color={activeTheme.colors.primary} />
              {basketItemCount > 0 && (
                <View style={[styles.basketBadge, themeStyles.basketBadge]}>
                  <Text style={styles.basketBadgeText}>{basketItemCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.tabContainer}>
          <TouchableOpacity 
            style={[
              styles.tab,
              activeTab === 'challenges' ? [styles.activeTab, themeStyles.activeTab] : styles.inactiveTab
            ]}
            onPress={() => onTabPress('challenges')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'challenges' ? styles.activeTabText : [styles.inactiveTabText, themeStyles.inactiveTabText]
            ]}>
              Challenges
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[
              styles.tab,
              activeTab === 'dcstore' ? [styles.activeTab, themeStyles.activeTab] : styles.inactiveTab
            ]}
            onPress={() => onTabPress('dcstore')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'dcstore' ? styles.activeTabText : [styles.inactiveTabText, themeStyles.inactiveTabText]
            ]}>
              DC Store
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
  },
  header: {
    paddingHorizontal: 15,
    paddingVertical: 8,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  dcBalance: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#DA972E',
    gap: 6,
  },
  dcAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  basketButton: {
    position: 'relative',
    padding: 8,
  },
  basketBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  basketBadgeText: {
    color: 'white',
    fontSize: 11,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: 25,
    padding: 2,
    marginHorizontal: 15,
  },
  tab: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderRadius: 23,
  },
  activeTab: {
  },
  inactiveTab: {
    backgroundColor: 'transparent',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabText: {
    color: 'white',
  },
  inactiveTabText: {
  },
});