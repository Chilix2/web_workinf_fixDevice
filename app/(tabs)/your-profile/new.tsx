import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, TextInput, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { activeTheme } from '../../../constants/themes';
import { users } from '../../../constants/mockData';
import { Check } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function NewChatPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState(new Set());
  
  const filteredUsers = users.filter(user => 
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUserSelect = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) {
      newSelected.delete(userId);
    } else {
      newSelected.add(userId);
    }
    setSelectedUsers(newSelected);
  };

  const handleStartChat = (userId: string) => {
    if (selectedUsers.size === 0) {
      // Single chat
      router.push(`/(tabs)/your-profile/chat/${userId}`);
    } else {
      // Group chat - for now, just start with the first selected user
      const firstUserId = Array.from(selectedUsers)[0];
      router.push(`/(tabs)/your-profile/chat/${firstUserId}`);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const renderUserItem = ({ item: user }) => {
    const isSelected = selectedUsers.has(user.id);
    
    return (
      <TouchableOpacity 
        style={[styles.userItem, isSelected && styles.selectedUserItem]}
        onPress={() => handleUserSelect(user.id)}
      >
        <Image source={{ uri: user.avatar }} style={styles.avatar} />
        <View style={styles.userInfo}>
          <Text style={styles.userName} numberOfLines={2} ellipsizeMode="tail">{user.username}</Text>
          <Text style={styles.userStatus}>Available</Text>
        </View>
        
        {/* Selection indicator */}
        <View style={[styles.selectionIndicator, isSelected && styles.selectedIndicator]}>
          {isSelected && <Check size={16} color="white" />}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>New Chat</Text>
        <TouchableOpacity onPress={handleCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
      </View>
      
      {/* Selected users count */}
      {selectedUsers.size > 0 && (
        <View style={styles.selectedCountContainer}>
          <Text style={styles.selectedCountText}>
            {selectedUsers.size} user{selectedUsers.size > 1 ? 's' : ''} selected
          </Text>
          <TouchableOpacity 
            style={styles.startGroupChatButton}
            onPress={() => handleStartChat('')}
          >
            <Text style={styles.startGroupChatText}>Start Group Chat</Text>
          </TouchableOpacity>
        </View>
      )}
      
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search users..."
          placeholderTextColor="rgba(255, 255, 255, 0.5)"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      
      <FlatList
        data={filteredUsers}
        renderItem={renderUserItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a', // Match Inbox background
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: 'white',
  },
  cancelText: {
    fontSize: 16,
    color: activeTheme.colors.primary,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  searchInput: {
    height: 48,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 24,
    paddingHorizontal: 20,
    color: 'white',
    fontSize: 16,
  },
  listContent: {
    paddingBottom: 20,
  },
  userItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 15,
    marginVertical: 4,
    borderRadius: 16,
  },
  selectedUserItem: {
    backgroundColor: 'rgba(139, 92, 246, 0.3)',
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 4,
    maxWidth: '85%',
  },
  userStatus: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  selectionIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedIndicator: {
    backgroundColor: activeTheme.colors.primary,
    borderColor: activeTheme.colors.primary,
  },
  selectedCountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.2)',
    marginHorizontal: 15,
    marginBottom: 10,
    borderRadius: 12,
  },
  selectedCountText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  startGroupChatButton: {
    backgroundColor: activeTheme.colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  startGroupChatText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});
