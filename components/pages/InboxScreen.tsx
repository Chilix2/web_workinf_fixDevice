import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, ScrollView, TextInput, Image, SectionList, Dimensions, NativeSyntheticEvent, NativeScrollEvent } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plus, MessageCircle, ShoppingBag, Bell, Bot, MoreVertical, Volume2, VolumeX, Pin, Palette } from 'lucide-react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { users, messages, notifications, aftermarketChats, getUserById, allChallengeNotifications, clothingListings } from '../../constants/mockData';
import { formatChatTime, formatNotificationDate, formatIndividualNotificationDate } from '../../utils/timeFormatters';
import { UserChallengeNotificationCard } from '../ui/UserChallengeNotificationCard';
import { ClothingListingCard } from '../ui/ClothingListingCard';
import { UnifiedCommentSection } from '../ui/UnifiedCommentSection';
import { challenges } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import { createTextShadow } from '../../utils/shadowUtils';
import { FixedNavigation } from '../ui/FixedNavigation';
import { groupByTimeBucket } from '../../utils/timeBuckets';
import { getProfileImageStyle } from '../../utils/profileImageUtils';
import StoryRing from '../ui/StoryRing';
import { hasActiveStory } from '../../constants/mockData';

const { height, width } = Dimensions.get('window');
const DEFAULT_BACKGROUND = 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1974&auto=format&fit=crop';

const PRESET_BACKGROUNDS = [
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1974&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1920&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1920&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=1920&auto=format&fit=crop'
];

const CARD_WIDTH = 180;
const CARD_SPACING = 12;
const VISIBLE_CARDS = 7; // Show all 7 cards

export default function InboxScreen() {
  const router = useRouter();
  
  const themeStyles = useMemo(() => ({
    container: {
      backgroundColor: activeTheme.colors.background,
    },
    newChatButton: {
      backgroundColor: activeTheme.colors.primary,
      shadowColor: activeTheme.colors.primary,
    },
    activeTabText: {
      color: activeTheme.colors.primary,
    },
  }), []);
  const [background, setBackground] = useState(DEFAULT_BACKGROUND);

  const [activeTab, setActiveTab] = useState('private');
  const [searchQuery, setSearchQuery] = useState('');
  const [showChallengeCards, setShowChallengeCards] = useState(true);
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [showChatModal, setShowChatModal] = useState(false);
  const [showOptionsModal, setShowOptionsModal] = useState(false);
  const [selectedChatForOptions, setSelectedChatForOptions] = useState<any>(null);
  const [mutedChats, setMutedChats] = useState(new Set());
  const [pinnedChats, setPinnedChats] = useState(new Set());
  const insets = useSafeAreaInsets();

  // Animation values for vertical dismiss
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(1);
  
  // Animation values for horizontal swipe
  const translateX = useSharedValue(0);
  const cardScale = useSharedValue(1);

  // Auto-cycle through challenge cards every 6 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentChallengeIndex(prev => (prev + 1) % allChallengeNotifications.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  // Reset animation values when cards become visible
  useEffect(() => {
    if (showChallengeCards) {
      translateY.value = withSpring(0);
      opacity.value = withSpring(1);
      translateX.value = withSpring(0);
      cardScale.value = withSpring(1);
    }
  }, [showChallengeCards]);

  // Vertical pan gesture for dismissing cards
  const verticalPanGesture = Gesture.Pan()
    .onUpdate((event) => {
      'worklet';
      // Only handle vertical movement
      if (Math.abs(event.translationY) > Math.abs(event.translationX)) {
        translateY.value = event.translationY;
        const progress = Math.abs(event.translationY) / 200;
        opacity.value = Math.max(0, 1 - progress);
      }
    })
    .onEnd((event) => {
      'worklet';
      const shouldDismiss = Math.abs(event.translationY) > 100 || Math.abs(event.velocityY) > 500;
      
      if (shouldDismiss && Math.abs(event.translationY) > Math.abs(event.translationX)) {
        const direction = event.translationY > 0 ? 1 : -1;
        translateY.value = withTiming(direction * height, { duration: 300 }, () => {
          'worklet';
          runOnJS(setShowChallengeCards)(false);
        });
        opacity.value = withTiming(0, { duration: 300 });
      } else {
        translateY.value = withSpring(0);
        opacity.value = withSpring(1);
      }
    });

  // Horizontal pan gesture for swiping between cards
  const horizontalPanGesture = Gesture.Pan()
    .onStart(() => {
      'worklet';
      cardScale.value = withSpring(0.95);
    })
    .onUpdate((event) => {
      'worklet';
      // Only handle horizontal movement
      if (Math.abs(event.translationX) > Math.abs(event.translationY)) {
        translateX.value = event.translationX;
      }
    })
    .onEnd((event) => {
      'worklet';
      cardScale.value = withSpring(1);
      
      const shouldSwipe = Math.abs(event.velocityX) > 800 || Math.abs(event.translationX) > 80;
      
      if (shouldSwipe && Math.abs(event.translationX) > Math.abs(event.translationY)) {
        if (event.velocityX > 0) {
          // Swipe right - go to previous card
          runOnJS(setCurrentChallengeIndex)((currentChallengeIndex - 1 + allChallengeNotifications.length) % allChallengeNotifications.length);
        } else {
          // Swipe left - go to next card
          runOnJS(setCurrentChallengeIndex)((currentChallengeIndex + 1) % allChallengeNotifications.length);
        }
      }
      
      translateX.value = withSpring(0);
    });

  // Combined gesture
  const combinedGesture = Gesture.Simultaneous(verticalPanGesture, horizontalPanGesture);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    if (offsetY <= 0 && !showChallengeCards) {
      setShowChallengeCards(true);
      translateY.value = withSpring(0);
      opacity.value = withSpring(1);
    }
  };

  const handleBackgroundChange = async (newBackground: string) => {
    setBackground(newBackground);
    try {
      await AsyncStorage.setItem('chat_background', newBackground);
    } catch (error) {
      console.error('Error saving background:', error);
    }
  };

  const handleChatOptions = (user: any) => {
    setSelectedChatForOptions(user);
    setShowOptionsModal(true);
  };

  const handleMuteChat = (userId: string) => {
    const newMuted = new Set(mutedChats);
    if (newMuted.has(userId)) {
      newMuted.delete(userId);
    } else {
      newMuted.add(userId);
    }
    setMutedChats(newMuted);
    setShowOptionsModal(false);
  };

  const handlePinChat = (userId: string) => {
    const newPinned = new Set(pinnedChats);
    if (newPinned.has(userId)) {
      newPinned.delete(userId);
    } else {
      newPinned.add(userId);
    }
    setPinnedChats(newPinned);
    setShowOptionsModal(false);
  };

  useEffect(() => {
    const loadBackground = async () => {
      try {
        const savedBackground = await AsyncStorage.getItem('chat_background');
        if (savedBackground) {
          setBackground(savedBackground);
        }
      } catch (error) {
        console.error('Error loading background:', error);
      }
    };
    loadBackground();
  }, []);

  const getMessagesByUser = (userId: string) => {
    return messages.filter(m => m.senderId === userId || m.receiverId === userId);
  };

  const getUnreadCount = (messages: any[]) => {
    return messages.filter(m => !m.isRead && m.receiverId === 'user1').length;
  };

  const groupedNotifications = React.useMemo(() => {
    const userNotifications = notifications
      .filter(n => n.userId === 'user1')
      .map(n => ({ ...n, timestamp: new Date(n.createdAt) }))
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

    return groupByTimeBucket(userNotifications);
  }, [notifications]);

  const renderNotificationItem = ({ item, section }) => {
    const mainUser = getUserById(item.relatedUserIds[0]);
    const additionalUsers = item.relatedUserIds.length - 1;

    if (!mainUser) return null;

    const getActionAndContent = (content: string) => {
      const actions = {
        'liked': 'liked',
        'commented:': 'commented:',
        'started following': 'started following',
        'mentioned you in': 'mentioned you in',
      };

      for (const [key, value] of Object.entries(actions)) {
        if (content.includes(key)) {
          return {
            action: value,
            remainingContent: content.replace(key, '').trim()
          };
        }
      }

      return { action: '', remainingContent: content };
    };

    const { action, remainingContent } = getActionAndContent(item.content);

    return (
      <TouchableOpacity style={styles.chatItem}>
        <View style={styles.notificationLeft}>
          {item.relatedUserIds.length > 0 && (
            <StoryRing
              user={mainUser}
              size={44}
              onPress={() => handleUserPress(mainUser.id)}
            />
          )}
          {additionalUsers > 0 && (
            <View style={styles.additionalUsersBadge}>
              <Text style={styles.additionalUsersText}>+{additionalUsers}</Text>
            </View>
          )}
        </View>

        <View style={styles.notificationContent}>
          <View style={styles.notificationHeader}>
            <Text style={styles.notificationUsername} numberOfLines={2} ellipsizeMode="tail">{mainUser.username}</Text>
            <Text style={styles.chatTime}>
              {formatIndividualNotificationDate(item.createdAt, section.title)}
            </Text>
          </View>

          <Text style={styles.notificationText}>
            {additionalUsers > 0 && <Text>and {additionalUsers} others </Text>}
            {action && <Text style={styles.notificationAction}>{action}</Text>}
            <Text>{remainingContent}</Text>
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderSectionHeader = ({ section: { title } }) => (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  const renderChatItem = ({ item: user }) => {
    const userMessages = getMessagesByUser(user.id);
    const lastMessage = userMessages[0];
    if (!lastMessage) {
      // Create a mock last message for users without messages
      const mockMessage = {
        id: `mock-${user.id}`,
        senderId: user.id,
        receiverId: 'user1',
        content: 'Hey! Love your style!',
        createdAt: new Date(Date.now() - 1000 * 60 * Math.random() * 1440).toISOString(),
        isRead: Math.random() > 0.5,
      };
      return renderChatItemWithMessage(user, mockMessage, [mockMessage]);
    }
    
    return renderChatItemWithMessage(user, lastMessage, userMessages);
  };

  const handleChatOpen = (user, userMessages) => {
    // Navigate to chat screen - support users are handled in the chat interface
    router.push(`/(tabs)/your-profile/chat/${user.id}`);
  };

  const handleUserPress = (userId: string) => {
    const user = getUserById(userId);
    if (user && hasActiveStory(userId)) {
      // Navigate to story viewer if user has active stories
      router.push(`/story-viewer?userId=${userId}`);
    } else {
      // Navigate to profile if no stories
      router.push(`/(creator)/${userId}`);
    }
  };

  const renderChatItemWithMessage = (user, lastMessage, userMessages) => {

    const unreadCount = getUnreadCount(userMessages);
    const isLastMessageFromMe = lastMessage.senderId === 'user1';

    let messagePreview = lastMessage.content;
    let messageStyle = styles.lastMessage;

    // Special message for support chat
    if (user.isSupport) {
      messagePreview = "Hi! I'm here to help with any questions.";
      messageStyle = [styles.lastMessage, { color: activeTheme.colors.primary }];
    } else if (unreadCount > 0) {
      messagePreview = `${unreadCount} new message${unreadCount > 1 ? 's' : ''}`;
      messageStyle = [styles.lastMessage, styles.unreadMessage];
    } else if (isLastMessageFromMe) {
      messagePreview = lastMessage.isRead ? messagePreview : 'Sent • ' + messagePreview;
      messageStyle = [styles.lastMessage, styles.sentMessage];
    }

    // Truncate long messages for preview
    if (messagePreview.length > 50) {
      messagePreview = messagePreview.substring(0, 50) + '...';
    }

    return (
      <TouchableOpacity style={styles.chatItem} onPress={() => handleChatOpen(user, userMessages)}>
        <View style={styles.avatarContainer}>
          <StoryRing
            user={user}
            size={50}
            onPress={() => handleUserPress(user.id)}
          />
          {user.isSupport && (
            <View style={styles.supportBadge}>
              <Bot size={14} color="white" />
            </View>
          )}
        </View>
        
        <View style={styles.chatInfo}>
          <View style={styles.chatHeader}>
            <Text style={styles.chatName} numberOfLines={2} ellipsizeMode="tail">{user.username}</Text>
            {/* Pin indicator */}
            {pinnedChats.has(user.id) && (
              <Pin size={14} color={activeTheme.colors.primary} style={styles.pinIcon} />
            )}
          </View>
          
          <View style={styles.messageContainer}>
            <Text style={messageStyle} numberOfLines={1}>
              {messagePreview}
            </Text>
            <Text style={styles.chatTime}>
              {formatChatTime(lastMessage.createdAt)}
            </Text>
          </View>
        </View>

        {/* Chat Options Menu */}
        <TouchableOpacity 
          style={styles.optionsButton}
          onPress={(e) => {
            e.stopPropagation();
            handleChatOptions(user);
          }}
        >
          <MoreVertical size={20} color="rgba(255, 255, 255, 0.7)" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const handleAftermarketOpen = (item: any) => {
    // Use actual messages from enhanced aftermarket chat data
    const chatMessages = item.messages || [];
    
    // Convert aftermarket messages to comment format for UnifiedCommentSection
    const formattedMessages = chatMessages.map(msg => ({
      id: msg.id,
      user: {
        id: msg.senderId,
        name: msg.senderId === 'user1' ? 'You' : item.with.username,
        avatar: msg.senderId === 'user1' ? users[0].avatar : item.with.avatar,
        isDesigner: item.with.isDesigner || false
      },
      content: msg.content,
      timestamp: msg.timestamp,
      likes: 0,
      dislikes: 0,
      replies: []
    }));

    setSelectedChat({
      user: item.with,
      messages: formattedMessages
    });
    setShowChatModal(true);
  };

  const renderAftermarketItem = ({ item }) => {
    const lastMessage = item.lastMessage || `About ${item.item}`;
    const unreadCount = item.unread || 0;
    const isMyTurn = item.lastMessageSenderId !== 'user1';
    
    let statusText = lastMessage;
    let statusStyle = [styles.lastMessage];

    if (unreadCount > 0) {
      statusText = `${unreadCount} new message${unreadCount > 1 ? 's' : ''}`;
      statusStyle.push(styles.unreadMessage);
    }

    return (
      <TouchableOpacity style={styles.chatItem} onPress={() => handleAftermarketOpen(item)}>
        {/* Left side - User info */}
        <StoryRing
          user={item.with}
          size={50}
          onPress={() => handleUserPress(item.with.id)}
        />
        
        <View style={styles.chatInfo}>
          <View style={styles.chatHeader}>
            <Text style={styles.chatName} numberOfLines={2} ellipsizeMode="tail">{item.with.username}</Text>
          </View>

          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.item}</Text>
            <View style={[
              styles.statusBadge,
              { backgroundColor: item.status === 'buying' ? '#3B82F6' : item.status === 'selling' ? '#10B981' : item.status === 'auction' ? '#F59E0B' : '#8B5CF6' }
            ]}>
              <Text style={styles.statusText}>
                {item.status === 'buying' ? 'Buying' : item.status === 'selling' ? 'Selling' : item.status === 'auction' ? 'Auction' : 'Swap'}
              </Text>
            </View>
          </View>
          
          <View style={styles.messageContainer}>
            <Text style={statusStyle} numberOfLines={1}>
              {statusText}
            </Text>
            <Text style={styles.chatTime}>
              {formatChatTime(item.createdAt)}
            </Text>
          </View>
        </View>

        {/* Right side - Item image */}
        <View style={styles.itemImageContainer}>
          <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
        </View>
      </TouchableOpacity>
    );
  };

  const getContentByTab = () => {
    switch (activeTab) {
      case 'private':
        // Add DD's Support as a special chat
        const supportChat = {
          id: 'dd-support',
          username: "DD's Support",
          avatar: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=150&h=150&fit=crop',
          bio: 'Your AI Fashion Assistant',
          isDesigner: false,
          isSupport: true,
          followers: 0,
          following: 0,
          posts: [],
          dresscode: 'Support'
        };
        
        const allUsers = [supportChat, ...users];
        const filteredUsers = allUsers.filter(user => 
          user.username.toLowerCase().includes(searchQuery.toLowerCase())
        );

        // Apply timestamp grouping to private chats
        const usersWithTimestamp = filteredUsers.map(user => {
          const userMessages = getMessagesByUser(user.id);
          const lastMessage = userMessages[0];
          const timestamp = lastMessage ? 
            new Date(lastMessage.createdAt) : 
            new Date(Date.now() - 1000 * 60 * Math.random() * 1440);
          return { ...user, timestamp };
        });
        
        return {
          sections: groupByTimeBucket(usersWithTimestamp),
          renderItem: ({ item }) => renderChatItem({ item }),
          renderSectionHeader
        };
      case 'aftermarket':
        const filteredAftermarketChats = aftermarketChats.filter(chat =>
            chat.with.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
            chat.item.toLowerCase().includes(searchQuery.toLowerCase())
        ).map(chat => ({
          ...chat,
          timestamp: new Date(chat.createdAt)
        }));
        
        return {
          sections: groupByTimeBucket(filteredAftermarketChats),
          renderItem: renderAftermarketItem,
          renderSectionHeader
        };
      case 'notifications':
        return {
          sections: groupedNotifications,
          renderItem: renderNotificationItem,
          renderSectionHeader
        };
      default:
        return { data: [], renderItem: null };
    }
  };

  const content = getContentByTab();

  // Get the cards to display with proper positioning
  const getVisibleCards = () => {
    const cards = [];
    for (let i = 0; i < VISIBLE_CARDS; i++) {
      const index = (currentChallengeIndex + i) % allChallengeNotifications.length;
      cards.push({
        ...allChallengeNotifications[index],
        displayIndex: i,
        cardIndex: index
      });
    }
    return cards;
  };

  // Animated styles for the card container
  const cardContainerAnimatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      cardScale.value,
      [0.95, 1],
      [0.95, 1],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { scale },
      ],
      opacity: opacity.value,
    };
  });

  return (
    <View style={[styles.container, themeStyles.container]}>
      <Image source={{ uri: background }} style={styles.background} />
      
      {/* Fixed Navigation - Available across all screens */}
      <FixedNavigation currentScreen="inbox" currentTab={activeTab} />
      
      <View style={[styles.content, { paddingTop: insets.top + 60 }]}>

        <View style={styles.tabs}>
          <TouchableOpacity 
            style={styles.tab}
            onPress={() => setActiveTab('private')}
          >
            <View style={styles.tabIconContainer}>
              <MessageCircle 
                size={activeTab === 'private' ? 24 : 20} 
                color={activeTab === 'private' ? '#8B5CF6' : 'rgba(255, 255, 255, 0.7)'} 
                strokeWidth={activeTab === 'private' ? 2.5 : 2}
              />
              {/* Instagram-style counter for messages */}
              <View style={styles.tabNotificationBadge}>
                <Text style={styles.tabNotificationText}>5</Text>
              </View>
            </View>
            <Text style={[
              styles.tabText, 
              activeTab === 'private' && [styles.activeTabText, themeStyles.activeTabText],
              activeTab === 'private' && { fontSize: 16, fontWeight: '700' }
            ]}>
              Private
            </Text>
            {activeTab === 'private' && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.tab}
            onPress={() => setActiveTab('aftermarket')}
          >
            <View style={styles.tabIconContainer}>
              <ShoppingBag 
                size={activeTab === 'aftermarket' ? 24 : 20} 
                color={activeTab === 'aftermarket' ? activeTheme.colors.primary : 'rgba(255, 255, 255, 0.7)'} 
                strokeWidth={activeTab === 'aftermarket' ? 2.5 : 2}
              />
              {/* Red dot indicator for new aftermarket items */}
              <View style={styles.tabRedDot} />
            </View>
            <Text style={[
              styles.tabText, 
              activeTab === 'aftermarket' && styles.activeTabText,
              activeTab === 'aftermarket' && { fontSize: 16, fontWeight: '700' }
            ]}>
              Aftermarket
            </Text>
            {activeTab === 'aftermarket' && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.tab}
            onPress={() => setActiveTab('notifications')}
          >
            <View style={styles.tabIconContainer}>
              <Bell 
                size={activeTab === 'notifications' ? 24 : 20} 
                color={activeTab === 'notifications' ? activeTheme.colors.primary : 'rgba(255, 255, 255, 0.7)'} 
                strokeWidth={activeTab === 'notifications' ? 2.5 : 2}
              />
              {/* Instagram-style counter for notifications */}
              <View style={styles.tabNotificationBadge}>
                <Text style={styles.tabNotificationText}>12</Text>
              </View>
            </View>
            {/* Remove redundant "Notifications" text */}
            {activeTab === 'notifications' && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        </View>

        {/* Add + button next to search */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search messages..."
            placeholderTextColor="rgba(255, 255, 255, 0.5)"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity 
            style={styles.newChatButton}
            onPress={() => router.push('/your-profile/new' as any)}
          >
            <Plus size={20} color="white" />
          </TouchableOpacity>
        </View>

        {/* Enhanced Challenge Cards or Clothing Listings */}
        {showChallengeCards && activeTab !== 'aftermarket' && (
          <GestureDetector gesture={combinedGesture}>
            <Animated.View style={[styles.challengeCardsContainer, cardContainerAnimatedStyle]}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.cardsScrollContent}
                snapToInterval={CARD_WIDTH + CARD_SPACING}
                decelerationRate="fast"
                pagingEnabled={false}
              >
                {allChallengeNotifications.map((notification, index) => (
                  <View 
                    key={`${notification.id}-${index}`}
                    style={[
                      styles.challengeCardWrapper,
                      {
                        marginRight: index === allChallengeNotifications.length - 1 ? 0 : CARD_SPACING,
                      }
                    ]}
                  >
                    <UserChallengeNotificationCard {...notification} />
                  </View>
                ))}
              </ScrollView>
            </Animated.View>
          </GestureDetector>
        )}

        {/* Clothing Listings for Aftermarket Tab */}
        {activeTab === 'aftermarket' && (
          <View style={styles.clothingListingsContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.clothingListingsScrollContent}
              snapToInterval={CARD_WIDTH + CARD_SPACING}
              decelerationRate="fast"
              pagingEnabled={false}
            >
              {clothingListings.map((listing, index) => (
                <View 
                  key={listing.id}
                  style={[
                    styles.clothingListingWrapper,
                    {
                      marginRight: index === clothingListings.length - 1 ? 0 : CARD_SPACING,
                    }
                  ]}
                >
                  <ClothingListingCard {...listing} />
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        <ScrollView 
          style={styles.screenScrollContainer} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
          scrollEventThrottle={16}
          bounces={false}
          overScrollMode="never"
          onScroll={handleScroll}
        >
          <View style={styles.chatListWrapper}>
            <SectionList
              sections={content.sections}
              renderItem={content.renderItem}
              renderSectionHeader={content.renderSectionHeader}
              keyExtractor={(item, index) => {
                // Create a unique key based on the item type and index
                if (item.id) return `${activeTab}-${item.id}-${index}`;
                if (item.userId) return `${activeTab}-${item.userId}-${index}`;
                if (item.with?.id) return `${activeTab}-${item.with.id}-${index}`;
                return `${activeTab}-item-${index}`;
              }}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[styles.chatList]}
              scrollEnabled={false}
            />
          </View>
        </ScrollView>


      </View>

      {/* Chat Modal using UnifiedCommentSection */}
      {showChatModal && selectedChat && (
        <Modal
          visible={showChatModal}
          animationType="slide"
          transparent={false}
          onRequestClose={() => setShowChatModal(false)}
        >
          <View style={styles.chatModalContainer}>
            <TouchableOpacity 
              style={styles.chatModalClose} 
              onPress={() => setShowChatModal(false)}
            >
              <Text style={styles.chatModalCloseText}>✕</Text>
            </TouchableOpacity>
            <UnifiedCommentSection
              title={selectedChat.user.username}
              subtitle="Direct Message"
              initialComments={selectedChat.messages}
              showHeader={true}
              headerImage={selectedChat.user.avatar}
              containerStyle={styles.chatCommentSection}
              blurIntensity={60}
            />
          </View>
        </Modal>
      )}

      {/* Chat Options Modal */}
      {showOptionsModal && selectedChatForOptions && (
        <Modal
          visible={showOptionsModal}
          animationType="fade"
          transparent={true}
          onRequestClose={() => setShowOptionsModal(false)}
        >
          <TouchableOpacity 
            style={styles.optionsModalOverlay}
            onPress={() => setShowOptionsModal(false)}
          >
            <View style={styles.optionsModalContainer}>
              <Text style={styles.optionsModalTitle}>Chat Options</Text>
              
              <TouchableOpacity 
                style={styles.optionsModalItem}
                onPress={() => handleMuteChat(selectedChatForOptions.id)}
              >
                {mutedChats.has(selectedChatForOptions.id) ? (
                  <Volume2 size={20} color={activeTheme.colors.primary} />
                ) : (
                  <VolumeX size={20} color="rgba(255, 255, 255, 0.7)" />
                )}
                <Text style={styles.optionsModalText}>
                  {mutedChats.has(selectedChatForOptions.id) ? 'Unmute' : 'Mute'} conversation
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.optionsModalItem}
                onPress={() => handlePinChat(selectedChatForOptions.id)}
              >
                <Pin 
                  size={20} 
                  color={pinnedChats.has(selectedChatForOptions.id) ? activeTheme.colors.primary : "rgba(255, 255, 255, 0.7)"} 
                />
                <Text style={styles.optionsModalText}>
                  {pinnedChats.has(selectedChatForOptions.id) ? 'Unpin' : 'Pin'} chat
                </Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.optionsModalItem}
                onPress={() => {
                  setShowOptionsModal(false);
                  // Navigate to background selection
                }}
              >
                <Palette size={20} color="rgba(255, 255, 255, 0.7)" />
                <Text style={styles.optionsModalText}>Change background</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.7,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: 'white',
    ...createTextShadow('rgba(0, 0, 0, 0.75)', { x: 0, y: 1 }, 3),
  },
  navDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  newChatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    gap: 8,
    position: 'relative',
    // transition: 'all 0.2s ease', // Not supported in React Native
  },
  tabText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabText: {
    textShadowColor: 'rgba(139, 92, 246, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  tabIndicator: {
    position: 'absolute',
    bottom: -1,
    left: '25%',
    right: '25%',
    height: 3,
    backgroundColor: activeTheme.colors.primary,
    borderRadius: 2,
    shadowColor: activeTheme.colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  tabIconContainer: {
    position: 'relative',
  },
  tabNotificationBadge: {
    position: 'absolute',
    top: -8,
    right: -8,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FF3B30',
    borderWidth: 1,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  tabNotificationText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  tabRedDot: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
    borderWidth: 1,
    borderColor: 'white',
  },
  challengeCardsContainer: {
    paddingVertical: 12,
  },
  cardsScrollContent: {
    paddingHorizontal: 15,
    alignItems: 'center',
  },
  challengeCardWrapper: {
    width: CARD_WIDTH,
    height: 220,
  },
  clothingListingsContainer: {
    paddingVertical: 12,
  },
  clothingListingsScrollContent: {
    paddingHorizontal: 15,
    alignItems: 'center',
  },
  clothingListingWrapper: {
    width: CARD_WIDTH,
    minHeight: 200,
  },
  screenScrollContainer: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    paddingTop: 10,
    paddingBottom: 15,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    height: 48,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 24,
    paddingHorizontal: 20,
    color: 'white',
    fontSize: 16,
  },
  chatListWrapper: {
    flex: 1,
    marginTop: 10,
  },
  chatList: {
    gap: 12,
    padding: 15,
    paddingTop: 15,
  },
  sectionHeader: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginBottom: 12,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'left',
    ...createTextShadow('rgba(0, 0, 0, 0.7)', { x: 0, y: 1 }, 2),
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 16,
    padding: 12,
    justifyContent: 'space-between',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 50,
    height: 50,
  },
  supportBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    backgroundColor: activeTheme.colors.primary,
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  itemImage: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  itemImageContainer: {
    marginLeft: 12,
  },
  userAvatar: {
    // borderRadius handled by getProfileImageStyle utility
  },
  designerAvatar: {
    // borderRadius handled by getProfileImageStyle utility
  },
  chatInfo: {
    flex: 1,
    marginLeft: 12,
  },
  chatHeader: {
    marginBottom: 4,
  },
  chatName: {
    fontSize: 15,
    fontWeight: '600',
    color: 'white',
    maxWidth: '85%',
  },
  messageContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  chatTime: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  itemInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    marginBottom: 4,
  },
  itemName: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
  lastMessage: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  unreadMessage: {
    color: 'white',
    fontWeight: '600',
  },
  sentMessage: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '400',
  },

  notificationLeft: {
    position: 'relative',
    marginRight: 12,
  },
  notificationAvatar: {
    width: 44,
    height: 44,
  },
  additionalUsersBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: activeTheme.colors.primary,
    borderRadius: 10,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
  },
  additionalUsersText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '600',
  },
  notificationContent: {
    flex: 1,
    marginRight: 12,
  },
  notificationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notificationUsername: {
    fontSize: 15,
    fontWeight: '600',
    color: 'white',
    maxWidth: '85%',
  },
  notificationText: {
    fontSize: 14,
    color: 'white',
    lineHeight: 20,
  },
  notificationAction: {
    color: activeTheme.colors.primary,
    fontWeight: '600',
  },
  notificationRight: {
    width: 44,
    height: 44,
  },
  notificationPostImage: {
    width: '100%',
    height: '100%',
    borderRadius: 6,
  },
  chatModalContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    position: 'relative',
  },
  chatModalClose: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1000,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatModalCloseText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  chatCommentSection: {
    position: 'absolute',
    top: 0,
    height: '100%',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
  optionsButton: {
    padding: 8,
    marginLeft: 8,
  },
  pinIcon: {
    marginLeft: 6,
  },
  optionsModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsModalContainer: {
    backgroundColor: 'rgba(30, 30, 30, 0.95)',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 40,
    minWidth: 250,
  },
  optionsModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
    marginBottom: 16,
  },
  optionsModalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 4,
  },
  optionsModalText: {
    fontSize: 16,
    color: 'white',
    marginLeft: 12,
    flex: 1,
  },
});