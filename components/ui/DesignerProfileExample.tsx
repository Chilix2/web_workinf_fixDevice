import React, { useState } from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { DesignerProfileCard, ClothingDetails } from './DesignerProfileCard';
import { ClothingDetailsSelector } from './ClothingDetailsSelector';
import { getUserById } from '../../constants/mockData';
import { activeTheme } from '../../constants/themes';

export const DesignerProfileExample: React.FC = () => {
  const [selectedFit, setSelectedFit] = useState<string>('regular');
  const [selectedColors, setSelectedColors] = useState<string[]>(['black', 'white']);
  const [selectedFabric, setSelectedFabric] = useState<string>('cotton');
  const [selectedSpecialities, setSelectedSpecialities] = useState<string[]>(['zipper', 'pockets']);

  // Get some example designers
  const designer1 = getUserById('user1'); // Sarah Johnson
  const designer2 = getUserById('user2'); // Alex Chen
  const designer4 = getUserById('user4'); // Maya Patel

  const exampleClothingDetails1: ClothingDetails = {
    fit: 'Oversized',
    colors: ['Black', 'White', 'Navy'],
    fabric: 'Organic Cotton',
    specialities: ['Zipper Details', 'Sustainable Materials']
  };

  const exampleClothingDetails2: ClothingDetails = {
    fit: 'Tailored',
    colors: ['Burgundy', 'Gold'],
    fabric: 'Silk Blend',
    specialities: ['Hand Embroidery', 'Convertible Design']
  };

  const exampleClothingDetails3: ClothingDetails = {
    fit: 'Relaxed',
    colors: ['Earth Tones', 'Terracotta'],
    fabric: 'Linen',
    specialities: ['Cultural Fusion', 'Asymmetric Cut']
  };

  const currentClothingDetails: ClothingDetails = {
    fit: selectedFit,
    colors: selectedColors,
    fabric: selectedFabric,
    specialities: selectedSpecialities
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Interactive Clothing Details Selector */}
      <ClothingDetailsSelector
        selectedFit={selectedFit}
        selectedColors={selectedColors}
        selectedFabric={selectedFabric}
        selectedSpecialities={selectedSpecialities}
        onFitChange={setSelectedFit}
        onColorsChange={setSelectedColors}
        onFabricChange={setSelectedFabric}
        onSpecialitiesChange={setSelectedSpecialities}
        maxColors={3}
        maxSpecialities={3}
      />

      {/* Example Designer Profile Cards */}
      {designer1 && (
        <DesignerProfileCard
          designer={designer1}
          clothingDetails={exampleClothingDetails1}
          onPress={() => console.log('Pressed designer 1')}
        />
      )}

      {designer2 && (
        <DesignerProfileCard
          designer={designer2}
          clothingDetails={exampleClothingDetails2}
          onPress={() => console.log('Pressed designer 2')}
        />
      )}

      {designer4 && (
        <DesignerProfileCard
          designer={designer4}
          clothingDetails={exampleClothingDetails3}
          onPress={() => console.log('Pressed designer 4')}
        />
      )}

      {/* Dynamic Profile Card with Selected Details */}
      {designer1 && (
        <DesignerProfileCard
          designer={designer1}
          clothingDetails={currentClothingDetails}
          onPress={() => console.log('Pressed dynamic designer')}
          style={styles.dynamicCard}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: activeTheme.colors.background,
    padding: 16,
  },
  dynamicCard: {
    borderWidth: 2,
    borderColor: activeTheme.colors.primary,
    marginBottom: 20,
  },
});