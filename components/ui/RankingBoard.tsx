import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { Trophy } from 'lucide-react-native';
import { users } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { formatSocialNumber } from '../../utils/formatters';
import StoryRing from './StoryRing';

// Sort users by DC points (descending) - only show users, not designers
const rankedUsers = [...users]
  .filter(user => !user.isDesigner && !user.isCurrentUser) // Only show users, not designers or current user
  .sort((a, b) => b.dcPoints - a.dcPoints)
  .slice(0, 5)
  .map((user, index) => {
    // Set logical DC point progression for ranking display
    const dcValues = [50000, 34000, 30000, 28000, 25000]; // 1st=50K, 2nd=34K, 3rd=30K, 4th=28K, 5th=25K
    return {
      ...user,
      dcPoints: dcValues[index] || user.dcPoints
    };
  });

type RankingBoardProps = {
  onUserPress: (userId: string) => void;
};

const RankingBoard: React.FC<RankingBoardProps> = ({ onUserPress }) => {
  // Render DC boxes with 2px spacing for headline
  const renderHeadlineDCBoxes = (dcPoints: number) => {
    const parts = [];
    const text = '50K';
    
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      
      // Individual character box
      parts.push(
        <View key={`char-${i}`} style={styles.headlineCharacterBox}>
          <Text style={styles.headlineCharacterText}>{char}</Text>
        </View>
      );
    }
    
    return parts;
  };

  const renderRankItem = ({ item, index }: { item: typeof users[0], index: number }) => (
    <View>
      <TouchableOpacity 
        style={styles.rankItem}
        onPress={() => onUserPress(item.id)}
      >
        <View style={styles.rankPosition}>
          <Text style={[
            styles.rankNumber,
            index === 0 ? styles.firstPlace : 
            index === 1 ? styles.secondPlace :
            index === 2 ? styles.thirdPlace : null
          ]}>
            {index + 1}
          </Text>
        </View>
        
        <StoryRing
          user={item}
          size={40}
          onPress={() => onUserPress(item.id)}
        />
        
        <View style={styles.userInfo}>
          <Text style={styles.username}>{item.username}</Text>
          <Text style={styles.userType}>
            {item.dresscode || 'Streetwear'}
          </Text>
        </View>
        
        <View style={styles.pointsContainer}>
          <Text style={styles.dcPointsText}>{formatSocialNumber(item.dcPoints)}</Text>
        </View>
      </TouchableOpacity>
      
      {/* Golden underline separator spanning full width */}
      <View style={styles.underlineSeparator} />
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Top Earner</Text>
        <View style={styles.headlineDcContainer}>
          <Trophy size={16} color="#DA972E" />
          <View style={styles.headlineDcBox}>
            {renderHeadlineDCBoxes(rankedUsers[0]?.dcPoints || 0)}
          </View>
        </View>
      </View>
      <FlatList
        data={rankedUsers}
        renderItem={renderRankItem}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 15,
    backgroundColor: '#F3E8FF', // Subtle light purple background per design spec
    borderRadius: 16,
    padding: 15,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: activeTheme.colors.text,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  headlineDcContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  headlineDcBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  headlineCharacterBox: {
    backgroundColor: '#DA972E',
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    width: 18,
    height: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  headlineCharacterText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 18,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
  listContent: {
    gap: 10,
  },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  rankPosition: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  underlineSeparator: {
    height: 1,
    backgroundColor: '#DA972E',
    marginHorizontal: 15,
    marginTop: 8,
    marginBottom: 8,
  },
  rankNumber: {
    fontWeight: '700',
    fontSize: 14,
    color: activeTheme.colors.text,
  },
  firstPlace: {
    color: '#F59E0B', // Gold
  },
  secondPlace: {
    color: '#94A3B8', // Silver
  },
  thirdPlace: {
    color: '#B45309', // Bronze
  },
  avatar: {
    width: 40,
    height: 40,
    marginRight: 10,
  },
  userAvatar: {
    borderRadius: 20,
  },
  designerAvatar: {
    borderRadius: 8,
  },
  userInfo: {
    flex: 1,
  },
  username: {
    fontSize: 14,
    fontWeight: '600',
    color: activeTheme.colors.text,
  },
  userType: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
  },
  pointsContainer: {
    alignItems: 'flex-end',
  },
  dcPointsText: {
    fontSize: 14,
    fontWeight: '600',
    color: activeTheme.colors.primary,
  },
});

export default RankingBoard;