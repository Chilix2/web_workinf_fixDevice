import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Dimensions,
  TextInput,
  Alert,
  Animated,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import {
  X,
  Search,
  Check,
} from 'lucide-react-native';
import { users, getUserById } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { getProfileImageStyle } from '../../utils/profileImageUtils';

const { width, height } = Dimensions.get('window');
const POPUP_HEIGHT = height * 0.5; // Half screen height

interface User {
  id: string;
  username: string;
  displayName: string;
  profileImage: string;
  isDesigner: boolean;
  isVerified: boolean;
}

interface StorySharePopupProps {
  visible: boolean;
  onClose: () => void;
  onShare: (userIds: string[]) => void;
  storyId?: string;
}

const StorySharePopup: React.FC<StorySharePopupProps> = ({
  visible,
  onClose,
  onShare,
  storyId
}) => {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [recentContacts, setRecentContacts] = useState<User[]>([]);
  const slideAnim = useRef(new Animated.Value(height)).current;

  useEffect(() => {
    if (visible) {
      // Load recent contacts (mock data for now)
      const mockRecentContacts = users.slice(0, 6).map(user => ({
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        profileImage: user.profileImage,
        isDesigner: user.isDesigner,
        isVerified: user.isVerified,
      }));
      setRecentContacts(mockRecentContacts);
      
      Animated.spring(slideAnim, {
        toValue: height - POPUP_HEIGHT,
        useNativeDriver: false,
        tension: 100,
        friction: 8,
      }).start();
    } else {
      Animated.spring(slideAnim, {
        toValue: height,
        useNativeDriver: false,
        tension: 100,
        friction: 8,
      }).start();
    }
  }, [visible]);

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSend = () => {
    if (selectedUsers.length === 0) {
      Alert.alert('No Recipients', 'Please select at least one person to share with.');
      return;
    }
    
    onShare(selectedUsers);
    setSelectedUsers([]);
    setSearchQuery('');
    onClose();
    
    Alert.alert('Shared!', `Story shared with ${selectedUsers.length} ${selectedUsers.length === 1 ? 'person' : 'people'}.`);
  };

  const renderUserItem = ({ item }: { item: User }) => {
    const isSelected = selectedUsers.includes(item.id);
    
    return (
      <TouchableOpacity
        style={styles.userItem}
        onPress={() => toggleUserSelection(item.id)}
      >
        <View style={styles.userInfo}>
          <View style={[styles.avatarContainer, getProfileImageStyle(item)]}>
            <Image
              source={{ uri: item.profileImage }}
              style={styles.avatar}
              contentFit="cover"
            />
          </View>
          <View style={styles.userDetails}>
            <Text style={styles.displayName}>{item.displayName}</Text>
            <Text style={styles.username}>@{item.username}</Text>
          </View>
        </View>
        <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
          {isSelected && <Check size={16} color="white" />}
        </View>
      </TouchableOpacity>
    );
  };

  const renderRecentContact = ({ item }: { item: User }) => {
    const isSelected = selectedUsers.includes(item.id);
    
    return (
      <TouchableOpacity
        style={styles.recentContact}
        onPress={() => toggleUserSelection(item.id)}
      >
        <View style={[styles.recentAvatarContainer, getProfileImageStyle(item)]}>
          <Image
            source={{ uri: item.profileImage }}
            style={styles.recentAvatar}
            contentFit="cover"
          />
          {isSelected && (
            <View style={styles.selectedOverlay}>
              <Check size={20} color="white" />
            </View>
          )}
        </View>
        <Text style={styles.recentUsername} numberOfLines={1}>
          {item.username}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <BlurView intensity={20} style={StyleSheet.absoluteFill} />
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />
        
        <Animated.View style={[styles.popup, { transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.header}>
            <Text style={styles.title}>Share Story</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <X size={24} color={activeTheme.colors.text} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchContainer}>
            <Search size={20} color={activeTheme.colors.textSecondary} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search people..."
              placeholderTextColor={activeTheme.colors.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {recentContacts.length > 0 && (
            <View style={styles.recentSection}>
              <Text style={styles.sectionTitle}>Recent</Text>
              <FlatList
                horizontal
                data={recentContacts}
                renderItem={renderRecentContact}
                keyExtractor={item => item.id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.recentList}
              />
            </View>
          )}

          <View style={styles.allUsersSection}>
            <FlatList
              data={filteredUsers}
              renderItem={renderUserItem}
              keyExtractor={item => item.id}
              showsVerticalScrollIndicator={false}
              style={styles.usersList}
            />
          </View>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.sendButton, selectedUsers.length === 0 && styles.sendButtonDisabled]}
              onPress={handleSend}
              disabled={selectedUsers.length === 0}
            >
              <Text style={[styles.sendButtonText, selectedUsers.length === 0 && styles.sendButtonTextDisabled]}>
                Send {selectedUsers.length > 0 && `(${selectedUsers.length})`}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  popup: {
    height: POPUP_HEIGHT,
    backgroundColor: activeTheme.colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: activeTheme.colors.text,
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: activeTheme.colors.inputBackground,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    margin: 20,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: activeTheme.colors.text,
  },
  recentSection: {
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: activeTheme.colors.text,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  recentList: {
    paddingHorizontal: 16,
    gap: 16,
  },
  recentContact: {
    alignItems: 'center',
    width: 70,
  },
  recentAvatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginBottom: 8,
    position: 'relative',
  },
  recentAvatar: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
  },
  selectedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(79, 216, 207, 0.8)',
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentUsername: {
    fontSize: 12,
    color: activeTheme.colors.text,
    textAlign: 'center',
  },
  allUsersSection: {
    flex: 1,
  },
  usersList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 22,
  },
  userDetails: {
    flex: 1,
  },
  displayName: {
    fontSize: 16,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 2,
  },
  username: {
    fontSize: 14,
    color: activeTheme.colors.textSecondary,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: activeTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: activeTheme.colors.primary,
    borderColor: activeTheme.colors.primary,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: activeTheme.colors.border,
  },
  sendButton: {
    backgroundColor: activeTheme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: activeTheme.colors.border,
  },
  sendButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  sendButtonTextDisabled: {
    color: activeTheme.colors.textSecondary,
  },
});

export default StorySharePopup;
