import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Image,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';

const OUTFIT_STYLES = [
  {
    id: 'casual',
    name: 'Casual',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop'
  },
  {
    id: 'streetwear',
    name: 'Streetwear',
    image: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?w=400&h=400&fit=crop'
  },
  {
    id: 'formal',
    name: 'Formal',
    image: 'https://images.unsplash.com/photo-1497339100210-9e87df79c218?w=400&h=400&fit=crop'
  },
  {
    id: 'athletic',
    name: 'Athletic',
    image: 'https://images.unsplash.com/photo-1483721310020-03333e577078?w=400&h=400&fit=crop'
  },
  {
    id: 'bohemian',
    name: 'Bohemian',
    image: 'https://images.unsplash.com/photo-1509087859087-a384654eca4d?w=400&h=400&fit=crop'
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    image: 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=400&h=400&fit=crop'
  }
];

export default function OutfitStyleSimpleScreen() {
  const router = useRouter();
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);

  const handleStyleSelect = (styleId: string) => {
    setSelectedStyle(styleId);
  };

  const handleContinue = async () => {
    if (!selectedStyle) {
      Alert.alert('Please select a style', 'You need to select an outfit style to continue');
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        Alert.alert('Error', 'No authenticated user found');
        return;
      }
      
      // Save outfit style to user profile
      const { error } = await supabase
        .from('profiles')
        .update({
          outfit_style: selectedStyle
        })
        .eq('id', user.id);
      
      if (error) {
        console.error('Error updating profile:', error);
        
        // More detailed error message for debugging
        let errorMessage = 'Failed to save outfit style';
        if (error.message) {
          errorMessage += `: ${error.message}`;
        }
        if (error.details) {
          errorMessage += `\nDetails: ${error.details}`;
        }
        
        Alert.alert('Error', errorMessage);
        
        // For development, we'll continue anyway
        if (__DEV__) {
          console.log('Continuing despite error (DEV mode)');
          router.push('/(tabs)/home');
        }
        return;
      }
      
      // Continue to next screen - this would be the final screen in onboarding
      router.push('/(tabs)/home');
    } catch (error) {
      console.error('Error in outfit style selection:', error);
      Alert.alert('Error', 'An unexpected error occurred');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Your Style</Text>
        <View style={{ width: 50 }} />
      </View>
      
      <ScrollView style={styles.content}>
        <Text style={styles.title}>What's your outfit style?</Text>
        <Text style={styles.subtitle}>This helps us personalize your experience</Text>
        
        <View style={styles.stylesGrid}>
          {OUTFIT_STYLES.map(style => (
            <TouchableOpacity
              key={style.id}
              style={[
                styles.styleItem,
                selectedStyle === style.id && styles.selectedStyleItem
              ]}
              onPress={() => handleStyleSelect(style.id)}
            >
              <Image
                source={{ uri: style.image }}
                style={styles.styleImage}
              />
              <View style={[
                styles.styleOverlay,
                selectedStyle === style.id && styles.selectedStyleOverlay
              ]}>
                <Text style={styles.styleName}>{style.name}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        
        <View style={styles.spacer} />
      </ScrollView>
      
      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.continueButton,
            !selectedStyle && styles.disabledButton
          ]} 
          onPress={handleContinue}
          disabled={!selectedStyle}
        >
          <Text style={styles.continueButtonText}>Complete Profile</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 16,
    color: '#8B5CF6',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 20,
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  stylesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  styleItem: {
    width: '48%',
    height: 150,
    marginBottom: 16,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  selectedStyleItem: {
    borderWidth: 3,
    borderColor: '#8B5CF6',
  },
  styleImage: {
    width: '100%',
    height: '100%',
  },
  styleOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
  },
  selectedStyleOverlay: {
    backgroundColor: 'rgba(139,92,246,0.7)',
  },
  styleName: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  continueButton: {
    backgroundColor: '#8B5CF6',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#d1d5db',
  },
  continueButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  spacer: {
    height: 100,
  },
});
