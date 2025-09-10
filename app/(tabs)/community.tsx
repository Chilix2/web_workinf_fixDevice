import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import CommunityPage from '../../components/pages/CommunityPage';
import { BasketProvider } from '../../hooks/useBasket';

export default function CommunityScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <BasketProvider>
        <CommunityPage />
      </BasketProvider>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});