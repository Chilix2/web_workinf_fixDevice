import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { Shirt, Palette, Scissors, Sparkles } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { User } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { formatSocialNumber } from '../../utils/formatters';

export interface ClothingDetails {
  fit?: string;
  colors?: string[];
  fabric?: string;
  specialities?: string[];
}

interface DesignerProfileCardProps {
  designer: User;
  clothingDetails?: ClothingDetails;
  onPress?: () => void;
  style?: any;
}

export const DesignerProfileCard: React.FC<DesignerProfileCardProps> = ({
  designer,
  clothingDetails,
  onPress,
  style,
}) => {
  const renderClothingDetail = (
    icon: React.ReactNode,
    label: string,
    value: string | string[] | undefined
  ) => {
    if (!value) return null;

    const displayValue = Array.isArray(value) ? value.join(', ') : value;

    return (
      <View style={styles.detailRow}>
        <View style={styles.detailIcon}>
          {icon}
        </View>
        <View style={styles.detailContent}>
          <Text style={styles.detailLabel}>{label}</Text>
          <Text style={styles.detailValue}>{displayValue}</Text>
        </View>
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={['rgba(146, 122, 255, 0.1)', 'rgba(166, 148, 255, 0.05)']}
        style={styles.gradient}
      />
      
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <Image
            source={{ uri: designer.avatar }}
            style={[
              styles.avatar,
              designer.isDesigner ? styles.designerAvatar : styles.userAvatar
            ]}
          />

        </View>
        
        <View style={styles.designerInfo}>
          <Text style={styles.designerName}>{designer.name || designer.username}</Text>
          <Text style={styles.designerUsername}>@{designer.username}</Text>
          {designer.bio && (
            <Text style={styles.designerBio} numberOfLines={2}>
              {designer.bio}
            </Text>
          )}
        </View>
      </View>

      {/* Clothing Details Section */}
      {clothingDetails && (
        <View style={styles.detailsSection}>
          <Text style={styles.detailsTitle}>Clothing Details</Text>
          
          {renderClothingDetail(
            <Shirt size={16} color={activeTheme.colors.primary} />,
            'Fit',
            clothingDetails.fit
          )}
          
          {renderClothingDetail(
            <Palette size={16} color={activeTheme.colors.primary} />,
            'Colors',
            clothingDetails.colors
          )}
          
          {renderClothingDetail(
            <Scissors size={16} color={activeTheme.colors.primary} />,
            'Fabric',
            clothingDetails.fabric
          )}
          
          {renderClothingDetail(
            <Sparkles size={16} color={activeTheme.colors.primary} />,
            'Specialities',
            clothingDetails.specialities
          )}
        </View>
      )}

      {/* Stats Section */}
      <View style={styles.statsSection}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatSocialNumber(designer.followerCount)}</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatSocialNumber(designer.postsCount || 0)}</Text>
          <Text style={styles.statLabel}>Posts</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>{formatSocialNumber(designer.dcPoints)}</Text>
          <Text style={styles.statLabel}>DC Points</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: activeTheme.colors.card,
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    boxShadow: '0px 2px 8px rgba(0, 0, 0, 0.1)',
    elevation: 4,
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
    position: 'relative',
    overflow: 'hidden',
  },
  gradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 60,
    height: 60,
    borderWidth: 2,
    borderColor: activeTheme.colors.primary,
  },
  userAvatar: {
    borderRadius: 30,
  },
  designerAvatar: {
    borderRadius: 12,
  },
  designerBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: activeTheme.colors.card,
    borderRadius: 10,
    padding: 2,
  },
  designerInfo: {
    flex: 1,
  },
  designerName: {
    fontSize: 18,
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginBottom: 2,
  },
  designerUsername: {
    fontSize: 14,
    color: activeTheme.colors.subtext,
    marginBottom: 4,
  },
  designerBio: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
    lineHeight: 16,
  },
  detailsSection: {
    backgroundColor: 'rgba(146, 122, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderLeftWidth: 3,
    borderLeftColor: activeTheme.colors.primary,
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  detailIcon: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 2,
    textTransform: 'capitalize',
  },
  detailValue: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
    lineHeight: 16,
    textTransform: 'capitalize',
  },
  statsSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: activeTheme.colors.border,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: activeTheme.colors.subtext,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: activeTheme.colors.border,
  },
});