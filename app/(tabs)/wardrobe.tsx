import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { activeTheme } from '../../constants/themes';
import CoatHangerIcon from '../../components/ui/CoatHangerIcon';

export default function WardrobePage() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 20 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <CoatHangerIcon size={32} color={activeTheme.colors.primary} />
          <Text style={styles.title}>Wardrobe</Text>
          <Text style={styles.subtitle}>Your personal style collection</Text>
        </View>

        {/* Coming Soon Content */}
        <View style={styles.comingSoonContainer}>
          <CoatHangerIcon size={64} color={activeTheme.colors.primary} />
          <Text style={styles.comingSoonTitle}>Coming Soon</Text>
          <Text style={styles.comingSoonText}>
            Your digital wardrobe is being prepared! Soon you'll be able to:
          </Text>
          
          <View style={styles.featuresList}>
            <Text style={styles.featureItem}>• Browse your clothing collection</Text>
            <Text style={styles.featureItem}>• Create outfit combinations</Text>
            <Text style={styles.featureItem}>• Track your favorite pieces</Text>
            <Text style={styles.featureItem}>• Get styling recommendations</Text>
            <Text style={styles.featureItem}>• Share your looks with friends</Text>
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
  content: {
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: activeTheme.colors.text,
    marginTop: 12,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: activeTheme.colors.subtext,
    textAlign: 'center',
  },
  comingSoonContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  comingSoonTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginTop: 20,
    marginBottom: 16,
  },
  comingSoonText: {
    fontSize: 16,
    color: activeTheme.colors.subtext,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  featuresList: {
    alignSelf: 'stretch',
    backgroundColor: activeTheme.colors.card,
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
  },
  featureItem: {
    fontSize: 16,
    color: activeTheme.colors.text,
    lineHeight: 28,
    marginBottom: 8,
  },
});
