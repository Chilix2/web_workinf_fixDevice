import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
} from 'react-native';
import { ChevronLeft, Users, UserCheck, Heart, Share2, Eye, EyeOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { activeTheme } from '../../constants/themes';
import { useStoryStore } from '../../store/storyStoreContext';
import { StorySettings } from '../../types/story';

interface StorySettingsScreenProps {
  onBack: () => void;
}

const StorySettingsScreen: React.FC<StorySettingsScreenProps> = ({ onBack }) => {
  const insets = useSafeAreaInsets();
  const { storySettings, updateStorySettings } = useStoryStore();
  
  const [localSettings, setLocalSettings] = useState<StorySettings>(storySettings);

  const handleSaveSettings = () => {
    updateStorySettings(localSettings);
    onBack();
  };

  const updateSetting = (key: keyof StorySettings, value: any) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
  };

  const privacyOptions = [
    {
      value: 'everyone' as const,
      label: 'Everyone',
      description: 'Anyone can see your story',
      icon: <Users size={24} color={activeTheme.colors.primary} />
    },
    {
      value: 'followers' as const,
      label: 'Followers',
      description: 'Only your followers can see your story',
      icon: <UserCheck size={24} color={activeTheme.colors.primary} />
    },
    {
      value: 'close_friends' as const,
      label: 'Close Friends',
      description: 'Only your close friends can see your story',
      icon: <Heart size={24} color="#4ED8CF" />
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <ChevronLeft size={24} color="white" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Story Settings</Text>
        <TouchableOpacity onPress={handleSaveSettings} style={styles.saveButton}>
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Privacy Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy</Text>
          <Text style={styles.sectionDescription}>
            Control who can see your stories
          </Text>

          {privacyOptions.map((option) => (
            <TouchableOpacity
              key={option.value}
              onPress={() => updateSetting('whoCanSee', option.value)}
              style={[
                styles.optionItem,
                localSettings.whoCanSee === option.value && styles.selectedOption
              ]}
            >
              <View style={styles.optionIcon}>
                {option.icon}
              </View>
              <View style={styles.optionContent}>
                <Text style={[
                  styles.optionLabel,
                  localSettings.whoCanSee === option.value && styles.selectedOptionLabel
                ]}>
                  {option.label}
                </Text>
                <Text style={styles.optionDescription}>
                  {option.description}
                </Text>
              </View>
              <View style={[
                styles.radioButton,
                localSettings.whoCanSee === option.value && styles.selectedRadio
              ]}>
                {localSettings.whoCanSee === option.value && (
                  <View style={styles.radioInner} />
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Interaction Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Interactions</Text>
          <Text style={styles.sectionDescription}>
            Control how people can interact with your stories
          </Text>

          <View style={styles.switchItem}>
            <View style={styles.switchContent}>
              <Share2 size={24} color={activeTheme.colors.text} />
              <View style={styles.switchText}>
                <Text style={styles.switchLabel}>Allow Sharing</Text>
                <Text style={styles.switchDescription}>
                  Let people share your stories to their own stories
                </Text>
              </View>
            </View>
            <Switch
              value={localSettings.allowSharing}
              onValueChange={(value) => updateSetting('allowSharing', value)}
              trackColor={{ false: 'rgba(255,255,255,0.2)', true: activeTheme.colors.primary }}
              thumbColor="white"
            />
          </View>

          <View style={styles.switchItem}>
            <View style={styles.switchContent}>
              <Heart size={24} color={activeTheme.colors.text} />
              <View style={styles.switchText}>
                <Text style={styles.switchLabel}>Allow Replies</Text>
                <Text style={styles.switchDescription}>
                  Let people reply to your stories with messages
                </Text>
              </View>
            </View>
            <Switch
              value={localSettings.allowReplies}
              onValueChange={(value) => updateSetting('allowReplies', value)}
              trackColor={{ false: 'rgba(255,255,255,0.2)', true: activeTheme.colors.primary }}
              thumbColor="white"
            />
          </View>
        </View>

        {/* Display Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Display</Text>
          <Text style={styles.sectionDescription}>
            Control what information is shown on your stories
          </Text>

          <View style={styles.switchItem}>
            <View style={styles.switchContent}>
              <EyeOff size={24} color={activeTheme.colors.text} />
              <View style={styles.switchText}>
                <Text style={styles.switchLabel}>Hide View Count</Text>
                <Text style={styles.switchDescription}>
                  Don't show how many people viewed your story
                </Text>
              </View>
            </View>
            <Switch
              value={localSettings.hideViewCount}
              onValueChange={(value) => updateSetting('hideViewCount', value)}
              trackColor={{ false: 'rgba(255,255,255,0.2)', true: activeTheme.colors.primary }}
              thumbColor="white"
            />
          </View>
        </View>

        {/* Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Stories</Text>
          <View style={styles.infoCard}>
            <Eye size={20} color={activeTheme.colors.primary} />
            <Text style={styles.infoText}>
              Stories disappear after 24 hours. Only you can see who viewed your story.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: activeTheme.colors.border,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: activeTheme.colors.text,
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: activeTheme.colors.primary,
    borderRadius: 8,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginTop: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: activeTheme.colors.subtext,
    marginBottom: 20,
    lineHeight: 20,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: activeTheme.colors.card,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    borderColor: activeTheme.colors.primary,
    backgroundColor: `${activeTheme.colors.primary}10`,
  },
  optionIcon: {
    marginRight: 16,
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: activeTheme.colors.text,
    marginBottom: 4,
  },
  selectedOptionLabel: {
    color: activeTheme.colors.primary,
  },
  optionDescription: {
    fontSize: 13,
    color: activeTheme.colors.subtext,
    lineHeight: 18,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: activeTheme.colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedRadio: {
    borderColor: activeTheme.colors.primary,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: activeTheme.colors.primary,
  },
  switchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: activeTheme.colors.card,
    marginBottom: 12,
  },
  switchContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  switchText: {
    marginLeft: 16,
    flex: 1,
  },
  switchLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: activeTheme.colors.text,
    marginBottom: 4,
  },
  switchDescription: {
    fontSize: 13,
    color: activeTheme.colors.subtext,
    lineHeight: 18,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    backgroundColor: `${activeTheme.colors.primary}10`,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: activeTheme.colors.primary,
  },
  infoText: {
    fontSize: 14,
    color: activeTheme.colors.text,
    lineHeight: 20,
    marginLeft: 12,
    flex: 1,
  },
});

export default StorySettingsScreen;



