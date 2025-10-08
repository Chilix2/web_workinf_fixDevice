import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { Check, Plus } from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';
import { activeTheme } from '../../constants/themes';
import { formatSocialNumber } from '../../utils/formatters';

export interface UserSearchItem {
  id: string;
  username: string;
  name: string;
  avatar: string;
  isDesigner: boolean;
  isVerified?: boolean;
  followerCount: number;
  isFollowing?: boolean;
  bio?: string;
}

interface UserSearchResultProps {
  user: UserSearchItem;
  onPress: (user: UserSearchItem) => void;
  onFollowPress: (user: UserSearchItem) => void;
}

const UserSearchResult: React.FC<UserSearchResultProps> = ({
  user,
  onPress,
  onFollowPress,
}) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(user)}
      activeOpacity={0.7}
    >
      {/* Avatar */}
      <View style={styles.avatarContainer}>
        <Image
          source={{ uri: user.avatar }}
          style={[
            styles.avatar,
            user.isDesigner ? styles.designerAvatar : styles.userAvatar
          ]}
        />
        {user.isVerified && (
          <View style={styles.verifiedBadge}>
            <Check size={12} color="white" />
          </View>
        )}
      </View>

      {/* User Info */}
      <View style={styles.userInfo}>
        <View style={styles.nameContainer}>
          <Text style={styles.username}>@{user.username}</Text>
          {user.isDesigner && (
            <View style={styles.designerBadge}>
              <Text style={styles.designerBadgeText}>Designer</Text>
            </View>
          )}
        </View>
        
        <Text style={styles.name}>{user.name}</Text>
        
        <View style={styles.statsContainer}>
          <Text style={styles.followerCount}>
            {formatSocialNumber(user.followerCount)} followers
          </Text>
        </View>
        
        {user.bio && (
          <Text style={styles.bio} numberOfLines={1}>
            {user.bio}
          </Text>
        )}
      </View>

      {/* Follow Button */}
      <TouchableOpacity
        style={[
          styles.followButton,
          user.isFollowing && styles.followingButton
        ]}
        onPress={() => onFollowPress(user)}
        activeOpacity={0.8}
      >
        {user.isFollowing ? (
          <Check size={16} color="#6b7280" />
        ) : (
          <Plus size={16} color="white" />
        )}
        <Text style={[
          styles.followButtonText,
          user.isFollowing && styles.followingButtonText
        ]}>
          {user.isFollowing ? 'Following' : 'Follow'}
        </Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(20),
    paddingVertical: responsiveSize(12),
    backgroundColor: '#ffffff',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: responsiveSize(12),
  },
  avatar: {
    width: responsiveSize(50),
    height: responsiveSize(50),
    backgroundColor: '#f3f4f6',
  },
  userAvatar: {
    borderRadius: responsiveSize(25), // Circular for users
  },
  designerAvatar: {
    borderRadius: responsiveSize(8), // Rounded square for designers
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: responsiveSize(18),
    height: responsiveSize(18),
    borderRadius: responsiveSize(9),
    backgroundColor: activeTheme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  userInfo: {
    flex: 1,
    marginRight: responsiveSize(12),
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveSize(2),
  },
  username: {
    fontSize: responsiveSize(16),
    fontWeight: '600',
    color: '#111827',
    marginRight: responsiveSize(8),
  },
  designerBadge: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: responsiveSize(6),
    paddingVertical: responsiveSize(2),
    borderRadius: responsiveSize(4),
  },
  designerBadgeText: {
    fontSize: responsiveSize(10),
    fontWeight: '600',
    color: activeTheme.colors.primary,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: responsiveSize(14),
    color: '#6b7280',
    marginBottom: responsiveSize(4),
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: responsiveSize(4),
  },
  followerCount: {
    fontSize: responsiveSize(13),
    color: '#6b7280',
    fontWeight: '500',
  },
  bio: {
    fontSize: responsiveSize(13),
    color: '#6b7280',
    lineHeight: responsiveSize(16),
  },
  followButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsiveSize(16),
    paddingVertical: responsiveSize(8),
    backgroundColor: activeTheme.colors.primary,
    borderRadius: responsiveSize(6),
  },
  followingButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  followButtonText: {
    fontSize: responsiveSize(14),
    fontWeight: '600',
    color: 'white',
    marginLeft: responsiveSize(4),
  },
  followingButtonText: {
    color: '#6b7280',
  },
});

export default UserSearchResult;





