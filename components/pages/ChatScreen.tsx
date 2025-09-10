import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Phone, Video, MoreVertical } from 'lucide-react-native';
import { UnifiedCommentSection } from '../ui/UnifiedCommentSection';
import { users, hasActiveStory } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';
import UserAvatar from '../ui/UserAvatar';
import { AvatarSize } from '../../utils/avatarUtils';

interface ChatScreenProps {
  userId?: string;
  chatId?: string;
}

// Generate dynamic chat messages based on user type
const generateChatMessages = (otherUser: any, userId: string) => {
  const currentUser = users[0]; // Current user
  
  // AI Support conversation
  const aiSupportConversation = [
    { from: 'other', content: "Hello! I'm your AI assistant. How can I help you today? 🤖" },
    { from: 'current', content: "Hi! I need help with my recent order" },
    { from: 'other', content: "I'd be happy to help you with your order! Could you provide your order number or describe what you purchased?" },
    { from: 'current', content: "It was a designer jacket I ordered last week" },
    { from: 'other', content: "Let me check your recent orders... I see you ordered the sustainable wool blazer from @designerStudio. Is this the item you're asking about?" },
    { from: 'current', content: "Yes, that's the one!" },
    { from: 'other', content: "Perfect! Your order is currently being prepared for shipping. Expected delivery is in 3-5 business days. Would you like tracking information?" },
    { from: 'current', content: "That would be great, thanks!" }
  ];

  // Support team conversation
  const supportConversation = [
    { from: 'other', content: "Hi there! I'm from the support team. How can I assist you today? 💬" },
    { from: 'current', content: "I'm having issues with my account verification" },
    { from: 'other', content: "I understand you're having trouble with account verification. Let me help you with that right away." },
    { from: 'current', content: "My designer badge isn't showing even though I submitted all documents" },
    { from: 'other', content: "Let me check your verification status... I can see your documents were received. The review process typically takes 24-48 hours." },
    { from: 'current', content: "It's been 3 days already" },
    { from: 'other', content: "I apologize for the delay. I'm escalating this to our verification team immediately. You should receive an update within the next few hours." },
    { from: 'current', content: "Thank you for your help!" }
  ];
  
  // Different conversation templates based on user type
  const designerConversation = [
    { from: 'other', content: "Hi! I absolutely love your latest collection! The sustainable materials you're using are incredible 🌱" },
    { from: 'current', content: "Thank you so much! Sustainability is really important to me. Which piece caught your eye?" },
    { from: 'other', content: "The oversized blazer with the recycled wool blend. The cut is perfect! Is it available in navy?" },
    { from: 'current', content: "Yes! We have navy in stock. I can reserve one for you if you'd like. What size do you need?" },
    { from: 'other', content: "Medium would be perfect! Also, I saw you're doing a popup next week?" },
    { from: 'current', content: "Yes! Thursday to Sunday at the Design District. You should definitely come by! 🎉" },
    { from: 'other', content: "I'll be there! Can't wait to see the full collection in person", isGif: false },
    { from: 'current', content: "", isGif: true, gifUrl: "https://media.giphy.com/media/l0HlNQ03J5JxX6lva/giphy.gif" }
  ];

  const regularConversation = [
    { from: 'other', content: `Hey ${currentUser.username}! Your style is always on point! Where do you shop? 🛍️` },
    { from: 'current', content: "Thanks! I mix high street with vintage finds. Been loving thrift shopping lately!" },
    { from: 'other', content: "Same! Found any good spots recently? I'm always looking for new places" },
    { from: 'current', content: "There's this amazing vintage store on Melrose that just opened. They have incredible 90s pieces!" },
    { from: 'other', content: "No way! What's it called? I need to check it out this weekend" },
    { from: 'current', content: "Retro Revival! They're open till 8pm. The owner is super cool and gives styling tips too" },
    { from: 'other', content: "Perfect! Want to go together this Saturday? We could grab coffee after ☕" },
    { from: 'current', content: "That sounds amazing! Let's do it! 💕" }
  ];

  // Choose conversation based on user type
  let conversation;
  if (userId === 'ai-support') {
    conversation = aiSupportConversation;
  } else if (userId === 'support') {
    conversation = supportConversation;
  } else if (otherUser.isDesigner) {
    conversation = designerConversation;
  } else {
    conversation = regularConversation;
  }
  
  const timestamps = ["9:30 AM", "9:32 AM", "9:35 AM", "9:37 AM", "9:40 AM", "9:42 AM", "9:45 AM", "9:47 AM"];

  return conversation.map((msg, index) => ({
    id: `msg-${index}`,
    user: {
      id: msg.from === 'current' ? currentUser.id : otherUser.id,
      name: msg.from === 'current' ? currentUser.username : otherUser.username,
      avatar: msg.from === 'current' ? currentUser.avatar : otherUser.avatar,
      isDesigner: msg.from === 'current' ? currentUser.isDesigner : otherUser.isDesigner
    },
    content: msg.content,
    timestamp: timestamps[index],
    likes: 0,
    dislikes: 0,
    replies: [],
    isGif: msg.isGif || false,
    gifUrl: msg.gifUrl
  }));
};

export const ChatScreen: React.FC<ChatScreenProps> = ({ userId = 'user2', chatId }) => {
  const router = useRouter();
  const [messages, setMessages] = useState<any[]>([]);
  const [otherUser, setOtherUser] = useState<any>(null);

  useEffect(() => {
    // Handle special support users
    let user;
    if (userId === 'ai-support') {
      user = {
        id: 'ai-support',
        username: 'AI Assistant',
        avatar: 'https://cdn-icons-png.flaticon.com/512/4712/4712035.png',
        isDesigner: false,
        isSupport: true
      };
    } else if (userId === 'support') {
      user = {
        id: 'support',
        username: 'Support Team',
        avatar: 'https://cdn-icons-png.flaticon.com/512/906/906794.png',
        isDesigner: false,
        isSupport: true
      };
    } else {
      // Find the user from mock data
      user = users.find(u => u.id === userId) || users[1];
    }
    
    setOtherUser(user);
    
    // Generate chat messages
    const chatMessages = generateChatMessages(user, userId);
    setMessages(chatMessages.reverse()); // Reverse to show newest at bottom
  }, [userId]);

  if (!otherUser) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading chat...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Chat Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.userInfo}>
            <UserAvatar
              user={{
                id: otherUser.id,
                username: otherUser.username,
                avatar: otherUser.avatar,
                isDesigner: otherUser.isDesigner || false,
              }}
              size={36}
              showUsername={false}
              showStoryRing={true}
              storyStatus={hasActiveStory(otherUser.id) ? 'unseen' : 'none'}
            />
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{otherUser.username}</Text>
              <Text style={styles.userStatus}>Active now</Text>
            </View>
          </TouchableOpacity>
          
          <View style={styles.headerActions}>
            <TouchableOpacity style={styles.headerButton}>
              <Phone size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton}>
              <Video size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton}>
              <MoreVertical size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Chat Messages using UnifiedCommentSection */}
        <View style={styles.chatContainer}>
          <UnifiedCommentSection
            title={otherUser.username}
            subtitle="Direct Message"
            initialComments={messages}
            showHeader={false}
            headerImage={otherUser.avatar}
            containerStyle={styles.commentSection}
            blurIntensity={60}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  keyboardAvoid: {
    flex: 1,
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 50,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  backButton: {
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerAvatar: {
    width: 36,
    height: 36,
    marginRight: 12,
    borderWidth: 2,
    borderColor: activeTheme.colors.primary,
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  userStatus: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  headerButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatContainer: {
    flex: 1,
    position: 'relative',
  },
  commentSection: {
    position: 'relative',
    height: '100%',
    borderTopLeftRadius: 0,
    borderTopRightRadius: 0,
  },
});

export default ChatScreen;
