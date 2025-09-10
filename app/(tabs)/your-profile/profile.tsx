import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Edit, Camera, Star, Heart, MessageSquare } from 'lucide-react-native';
import { activeTheme } from '../../../constants/themes';
import { FixedNavigation } from '../../../components/ui/FixedNavigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ProfilePage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      {/* Fixed Navigation - Available across all screens */}
      <FixedNavigation currentScreen="profile" />
      
      <ScrollView 
        style={[styles.scrollContainer, { paddingTop: insets.top + 70 }]} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
      
      <View style={styles.header}>
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <Image 
              source={{ uri: 'https://images.immediate.co.uk/production/volatile/sites/3/2021/10/Squid-Game-smile-61e4ab0.jpg' }} 
              style={styles.avatar}
              contentFit="cover"
              transition={300}
            />
            <TouchableOpacity style={styles.cameraButton}>
              <Camera size={16} color="white" />
            </TouchableOpacity>
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>Sarah Designs</Text>
            <Text style={styles.userHandle}>@sarah_designs</Text>
            <View style={styles.badgeContainer}>
              <View style={styles.designerBadge}>
                <Star size={12} color="#FFD700" fill="#FFD700" />
                <Text style={styles.badgeText}>Designer</Text>
              </View>
            </View>
          </View>
        </View>
        
        <TouchableOpacity style={styles.editButton}>
          <Edit size={16} color={activeTheme.colors.primary} />
          <Text style={styles.editText}>Edit Profile</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bioSection}>
        <Text style={styles.bioText}>
          Fashion designer passionate about sustainable fashion and creating pieces that tell a story. 
          Love experimenting with textures and colors! 🌱✨
        </Text>
      </View>

      <View style={styles.statsSection}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>1.2K</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>856</Text>
          <Text style={styles.statLabel}>Following</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>234</Text>
          <Text style={styles.statLabel}>Posts</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>89</Text>
          <Text style={styles.statLabel}>Challenges</Text>
        </View>
      </View>

      <View style={styles.actionsSection}>
        <TouchableOpacity style={styles.actionButton}>
          <Heart size={20} color={activeTheme.colors.primary} />
          <Text style={styles.actionText}>My Likes</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <MessageSquare size={20} color={activeTheme.colors.primary} />
          <Text style={styles.actionText}>My Comments</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Star size={20} color={activeTheme.colors.primary} />
          <Text style={styles.actionText}>My Challenges</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.recentSection}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        <View style={styles.activityItem}>
          <Text style={styles.activityText}>Won "Sustainable Fashion" challenge</Text>
          <Text style={styles.activityTime}>2 hours ago</Text>
        </View>
        <View style={styles.activityItem}>
          <Text style={styles.activityText}>Posted new collection</Text>
          <Text style={styles.activityTime}>1 day ago</Text>
        </View>
        <View style={styles.activityItem}>
          <Text style={styles.activityText}>Reached 1K followers</Text>
          <Text style={styles.activityTime}>3 days ago</Text>
        </View>
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  scrollContainer: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: activeTheme.colors.primary,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: activeTheme.colors.primary,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginBottom: 4,
  },
  userHandle: {
    fontSize: 16,
    color: activeTheme.colors.subtext,
    marginBottom: 8,
  },
  badgeContainer: {
    flexDirection: 'row',
  },
  designerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFD700',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 122, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  editText: {
    fontSize: 14,
    fontWeight: '600',
    color: activeTheme.colors.primary,
  },
  bioSection: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  bioText: {
    fontSize: 16,
    color: activeTheme.colors.text,
    lineHeight: 24,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: activeTheme.colors.border,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: activeTheme.colors.subtext,
  },
  actionsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
  },
  actionButton: {
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    color: activeTheme.colors.text,
  },
  recentSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginBottom: 16,
  },
  activityItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  activityText: {
    fontSize: 16,
    color: activeTheme.colors.text,
    flex: 1,
  },
  activityTime: {
    fontSize: 14,
    color: activeTheme.colors.subtext,
  },

});
