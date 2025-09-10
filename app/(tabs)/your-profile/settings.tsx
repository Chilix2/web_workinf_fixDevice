import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Image, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  Shield, Bell, Palette, Globe, Lock, 
  CreditCard, ShoppingBag, HelpCircle, Info, ChevronRight, 
  Eye, MessageSquare, Heart, UserCheck, Camera, Smartphone 
} from 'lucide-react-native';
import { activeTheme } from '../../../constants/themes';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FixedNavigation } from '../../../components/ui/FixedNavigation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const PRESET_BACKGROUNDS = [
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?q=80&w=1974&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=1920&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=1920&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1445205170230-053b83016050?q=80&w=1920&auto=format&fit=crop'
];

export default function SettingsPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  
  // Settings state
  const [pushNotifications, setPushNotifications] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [messageNotifications, setMessageNotifications] = useState(true);
  const [likeNotifications, setLikeNotifications] = useState(true);
  const [followNotifications, setFollowNotifications] = useState(true);
  const [privateProfile, setPrivateProfile] = useState(false);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [autoPlayVideos, setAutoPlayVideos] = useState(true);
  const [showBackgroundModal, setShowBackgroundModal] = useState(false);
  const [selectedBackground, setSelectedBackground] = useState(PRESET_BACKGROUNDS[0]);

  // Load saved settings
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const savedBackground = await AsyncStorage.getItem('chat_background');
      if (savedBackground) {
        setSelectedBackground(savedBackground);
      }
      
      const savedSettings = await AsyncStorage.getItem('user_settings');
      if (savedSettings) {
        const settings = JSON.parse(savedSettings);
        setPushNotifications(settings.pushNotifications ?? true);
        setEmailNotifications(settings.emailNotifications ?? true);
        setMessageNotifications(settings.messageNotifications ?? true);
        setLikeNotifications(settings.likeNotifications ?? true);
        setFollowNotifications(settings.followNotifications ?? true);
        setPrivateProfile(settings.privateProfile ?? false);
        setShowOnlineStatus(settings.showOnlineStatus ?? true);
        setAutoPlayVideos(settings.autoPlayVideos ?? true);
      }
    } catch (error) {
      // Settings loading error
    }
  };

  const saveSettings = async (newSettings: any) => {
    try {
      await AsyncStorage.setItem('user_settings', JSON.stringify(newSettings));
    } catch (error) {
      // Settings saving error
    }
  };

  const handleBackgroundChange = async (newBackground: string) => {
    setSelectedBackground(newBackground);
    try {
      await AsyncStorage.setItem('chat_background', newBackground);
    } catch (error) {
      // Background saving error
    }
    setShowBackgroundModal(false);
  };

  const settingSections = [
    {
      title: 'Account & Privacy',
      icon: Shield,
      items: [
        {
          title: 'Private Profile',
          subtitle: 'Only followers can see your posts',
          type: 'switch',
          value: privateProfile,
          onToggle: (value: boolean) => {
            setPrivateProfile(value);
            saveSettings({ pushNotifications, emailNotifications, messageNotifications, likeNotifications, followNotifications, privateProfile: value, showOnlineStatus, autoPlayVideos });
          }
        },
        {
          title: 'Show Online Status',
          subtitle: 'Let others see when you\'re active',
          type: 'switch',
          value: showOnlineStatus,
          onToggle: (value: boolean) => {
            setShowOnlineStatus(value);
            saveSettings({ pushNotifications, emailNotifications, messageNotifications, likeNotifications, followNotifications, privateProfile, showOnlineStatus: value, autoPlayVideos });
          }
        },
        {
          title: 'Blocked Users',
          type: 'navigation',
          onPress: () => router.push('/settings/blocked-users')
        }
      ]
    },
    {
      title: 'Activity & Connections',
      icon: Heart,
      items: [
        {
          title: 'Upvotes Given',
          subtitle: 'View posts you\'ve upvoted',
          type: 'navigation',
          onPress: () => router.push('/activity')
        },
        {
          title: 'Downvotes Given',
          subtitle: 'View posts you\'ve downvoted',
          type: 'navigation',
          onPress: () => router.push('/activity/downvotes')
        },
        {
          title: 'Shared Posts',
          subtitle: 'Posts you\'ve shared',
          type: 'navigation',
          onPress: () => router.push('/activity/shared')
        },
        {
          title: 'Saved Posts',
          subtitle: 'Posts you\'ve saved',
          type: 'navigation',
          onPress: () => router.push('/activity/saved')
        },
        {
          title: 'Following',
          subtitle: 'Users you follow',
          type: 'navigation',
          onPress: () => router.push('/activity/following')
        },
        {
          title: 'Followers',
          subtitle: 'Users following you',
          type: 'navigation',
          onPress: () => router.push('/activity/followers')
        }
      ]
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        {
          title: 'Push Notifications',
          subtitle: 'Receive notifications on your device',
          type: 'switch',
          value: pushNotifications,
          onToggle: (value: boolean) => {
            setPushNotifications(value);
            saveSettings({ pushNotifications: value, emailNotifications, messageNotifications, likeNotifications, followNotifications, privateProfile, showOnlineStatus, autoPlayVideos });
          }
        },
        {
          title: 'Email Notifications',
          subtitle: 'Receive notifications via email',
          type: 'switch',
          value: emailNotifications,
          onToggle: (value: boolean) => {
            setEmailNotifications(value);
            saveSettings({ pushNotifications, emailNotifications: value, messageNotifications, likeNotifications, followNotifications, privateProfile, showOnlineStatus, autoPlayVideos });
          }
        },
        {
          title: 'Messages',
          subtitle: 'New message notifications',
          type: 'switch',
          value: messageNotifications,
          onToggle: (value: boolean) => {
            setMessageNotifications(value);
            saveSettings({ pushNotifications, emailNotifications, messageNotifications: value, likeNotifications, followNotifications, privateProfile, showOnlineStatus, autoPlayVideos });
          }
        },
        {
          title: 'Likes & Reactions',
          subtitle: 'When someone likes your content',
          type: 'switch',
          value: likeNotifications,
          onToggle: (value: boolean) => {
            setLikeNotifications(value);
            saveSettings({ pushNotifications, emailNotifications, messageNotifications, likeNotifications: value, followNotifications, privateProfile, showOnlineStatus, autoPlayVideos });
          }
        },
        {
          title: 'New Followers',
          subtitle: 'When someone follows you',
          type: 'switch',
          value: followNotifications,
          onToggle: (value: boolean) => {
            setFollowNotifications(value);
            saveSettings({ pushNotifications, emailNotifications, messageNotifications, likeNotifications, followNotifications: value, privateProfile, showOnlineStatus, autoPlayVideos });
          }
        }
      ]
    },
    {
      title: 'Theme & Display',
      icon: Palette,
      items: [
        {
          title: 'Chat Background',
          subtitle: 'Customize your chat appearance',
          type: 'navigation',
          onPress: () => setShowBackgroundModal(true)
        },
        {
          title: 'Auto-play Videos',
          subtitle: 'Videos play automatically in feed',
          type: 'switch',
          value: autoPlayVideos,
          onToggle: (value: boolean) => {
            setAutoPlayVideos(value);
            saveSettings({ pushNotifications, emailNotifications, messageNotifications, likeNotifications, followNotifications, privateProfile, showOnlineStatus, autoPlayVideos: value });
          }
        },
        {
          title: 'Dark Mode',
          subtitle: 'Switch to dark theme',
          type: 'navigation',
          onPress: () => {/* Dark mode toggle */}
        }
      ]
    },
    {
      title: 'Language & Region',
      icon: Globe,
      items: [
        {
          title: 'Language',
          subtitle: 'English (US)',
          type: 'navigation',
          onPress: () => router.push('/settings/language')
        },
        {
          title: 'Region',
          subtitle: 'United States',
          type: 'navigation',
          onPress: () => router.push('/settings/region')
        }
      ]
    },
    {
      title: 'Security & Login',
      icon: Lock,
      items: [
        {
          title: 'Change Password',
          type: 'navigation',
          onPress: () => router.push('/settings/change-password')
        },
        {
          title: 'Two-Factor Authentication',
          subtitle: 'Add extra security to your account',
          type: 'navigation',
          onPress: () => router.push('/settings/two-factor')
        },
        {
          title: 'Login Activity',
          subtitle: 'See where you\'re logged in',
          type: 'navigation',
          onPress: () => router.push('/settings/login-activity')
        }
      ]
    },
    {
      title: 'Support & Help',
      icon: HelpCircle,
      items: [
        {
          title: 'Chat with AI Assistant',
          subtitle: 'Get instant help from our AI support',
          type: 'navigation',
          onPress: () => router.push(`/(tabs)/your-profile/chat/ai-support`)
        },
        {
          title: 'FAQ',
          subtitle: 'Frequently asked questions',
          type: 'navigation',
          onPress: () => router.push('/faq')
        },
        {
          title: 'Contact Support',
          subtitle: 'Reach out to our support team',
          type: 'navigation',
          onPress: () => router.push(`/(tabs)/your-profile/chat/support`)
        }
      ]
    },
    {
      title: 'Orders & Payments',
      icon: CreditCard,
      items: [
        {
          title: 'Order History',
          subtitle: 'View your past purchases',
          type: 'navigation',
          onPress: () => router.push('/orders')
        },
        {
          title: 'Payment Methods',
          subtitle: 'Manage cards and payment options',
          type: 'navigation',
          onPress: () => router.push('/settings/payments')
        },
        {
          title: 'Designer Coins',
          subtitle: 'View DC balance and purchase history',
          type: 'navigation',
          onPress: () => router.push('/dcstore')
        },
        {
          title: 'Shipping Addresses',
          subtitle: 'Manage delivery addresses',
          type: 'navigation',
          onPress: () => router.push('/settings/addresses')
        }
      ]
    },
    {
      title: 'Help & Support',
      icon: HelpCircle,
      items: [
        {
          title: 'Help Center',
          type: 'navigation',
          onPress: () => router.push('/help')
        },
        {
          title: 'Contact Support',
          subtitle: 'Get help with your account',
          type: 'navigation',
          onPress: () => router.push(`/(tabs)/your-profile/chat/support`)
        },
        {
          title: 'Report a Problem',
          type: 'navigation',
          onPress: () => router.push('/report')
        },
        {
          title: 'Community Guidelines',
          type: 'navigation',
          onPress: () => router.push('/guidelines')
        }
      ]
    },
    {
      title: 'About',
      icon: Info,
      items: [
        {
          title: 'Version',
          subtitle: '1.0.0 (Beta)',
          type: 'info'
        },
        {
          title: 'Terms of Service',
          type: 'navigation',
          onPress: () => router.push('/terms')
        },
        {
          title: 'Privacy Policy',
          type: 'navigation',
          onPress: () => router.push('/privacy')
        },
        {
          title: 'Licenses',
          type: 'navigation',
          onPress: () => router.push('/licenses')
        }
      ]
    }
  ];

  const renderSettingItem = (item: any) => {
    return (
      <TouchableOpacity
        key={item.title}
        style={styles.settingItem}
        onPress={item.onPress}
        disabled={item.type === 'info' || item.type === 'switch'}
      >
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{item.title}</Text>
          {item.subtitle && (
            <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
          )}
        </View>
        
        <View style={styles.settingAction}>
          {item.type === 'switch' && (
            <Switch
              value={item.value}
              onValueChange={item.onToggle}
              trackColor={{ false: '#767577', true: activeTheme.colors.primary }}
              thumbColor={item.value ? '#ffffff' : '#f4f3f4'}
            />
          )}
          {item.type === 'navigation' && (
            <ChevronRight size={20} color={activeTheme.colors.subtext} />
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Fixed Navigation - Available across all screens */}
      <FixedNavigation currentScreen="settings" />
      
      <ScrollView 
        style={[styles.scrollContainer, { paddingTop: insets.top + 70 }]} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 40 }}
      >
        {settingSections.map((section) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHeader}>
              <section.icon size={20} color={activeTheme.colors.primary} />
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
            
            <View style={styles.sectionContent}>
              {section.items.map(renderSettingItem)}
            </View>
          </View>
        ))}
        
        <View style={styles.logoutSection}>
          <TouchableOpacity style={styles.logoutButton} onPress={() => router.push('/logout')}>
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Background Selection Modal */}
      <Modal
        visible={showBackgroundModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowBackgroundModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Chat Background</Text>
            <View style={styles.backgroundGrid}>
              {PRESET_BACKGROUNDS.map((bg, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.backgroundOption,
                    selectedBackground === bg && styles.selectedBackground
                  ]}
                  onPress={() => handleBackgroundChange(bg)}
                >
                  <Image
                    source={{ uri: bg }}
                    style={styles.backgroundThumbnail}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setShowBackgroundModal(false)}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: activeTheme.colors.text,
  },
  sectionContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    overflow: 'hidden',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  settingContent: {
    flex: 1,
    marginRight: 12,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: activeTheme.colors.text,
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: activeTheme.colors.subtext,
  },
  settingAction: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    marginTop: 20,
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: activeTheme.colors.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginBottom: 20,
    textAlign: 'center',
  },
  backgroundGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'center',
    marginBottom: 20,
  },
  backgroundOption: {
    width: '45%',
    aspectRatio: 16/9,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedBackground: {
    borderColor: activeTheme.colors.primary,
  },
  backgroundThumbnail: {
    width: '100%',
    height: '100%',
  },
  closeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeButtonText: {
    color: activeTheme.colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
