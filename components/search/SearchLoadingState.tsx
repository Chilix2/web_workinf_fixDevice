import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';

const { width } = Dimensions.get('window');

interface SearchLoadingStateProps {
  query?: string;
  message?: string;
}

const SearchLoadingState: React.FC<SearchLoadingStateProps> = ({
  query,
  message,
}) => {
  const getLoadingMessage = () => {
    if (message) return message;
    if (query) return `Searching for "${query}"...`;
    return 'Searching...';
  };

  return (
    <View style={styles.container}>
      {/* Loading Spinner */}
      <ActivityIndicator 
        size="large" 
        color={activeTheme.colors.primary}
        style={styles.spinner}
      />
      
      {/* Loading Message */}
      <Text style={styles.message}>
        {getLoadingMessage()}
      </Text>
      
      {/* Loading Hint */}
      <Text style={styles.hint}>
        Finding the best fashion matches for you
      </Text>

      {/* Skeleton Loading Cards */}
      <View style={styles.skeletonContainer}>
        <View style={styles.skeletonRow}>
          <View style={[styles.skeletonCard, { height: responsiveSize(200) }]} />
          <View style={[styles.skeletonCard, { height: responsiveSize(160) }]} />
        </View>
        <View style={styles.skeletonRow}>
          <View style={[styles.skeletonCard, { height: responsiveSize(180) }]} />
          <View style={[styles.skeletonCard, { height: responsiveSize(220) }]} />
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
  spinner: {
    marginBottom: responsiveSize(24),
  },
  message: {
    fontSize: responsiveSize(18),
    fontWeight: '600',
    color: activeTheme.colors.text,
    textAlign: 'center',
    marginBottom: responsiveSize(8),
  },
  hint: {
    fontSize: responsiveSize(14),
    color: activeTheme.colors.subtext,
    textAlign: 'center',
    marginBottom: responsiveSize(32),
    lineHeight: responsiveSize(20),
  },
  skeletonContainer: {
    width: '100%',
    paddingHorizontal: responsiveSize(16),
  },
  skeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: responsiveSize(12),
  },
  skeletonCard: {
    width: (width - responsiveSize(80)) / 2,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderRadius: responsiveSize(12),
    opacity: 0.6,
  },
});

export default SearchLoadingState;







