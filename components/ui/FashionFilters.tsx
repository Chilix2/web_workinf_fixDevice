import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

// Fashion theme colors
const FASHION_THEME = {
  primary: '#D6C1FF',
  secondary: '#6B3ACF',
  accent: '#FF85A1',
  dark: '#111111',
  light: '#E6E6E6',
  overlay: 'rgba(0, 0, 0, 0.3)',
};

// Fashion filters with shader-like effects
const FASHION_FILTERS = [
  {
    id: 'runway-glow',
    name: 'Runway Glow',
    description: 'Skin-tone boost, highlight bloom',
    colors: ['#FFE5E5', '#FFF0F0'],
    intensity: 0.8,
  },
  {
    id: 'velvet-blue',
    name: 'Velvet Blue',
    description: 'Deep blues, desaturated reds',
    colors: ['#1E3A8A', '#3B82F6'],
    intensity: 0.7,
  },
  {
    id: 'studio-matte',
    name: 'Studio Matte',
    description: 'Soft matte, neutral balance',
    colors: ['#F3F4F6', '#E5E7EB'],
    intensity: 0.6,
  },
  {
    id: 'paris-dust',
    name: 'Paris Dust',
    description: 'Pastel shadows + warm glow',
    colors: ['#FEF3C7', '#FDE68A'],
    intensity: 0.9,
  },
  {
    id: 'hypergloss',
    name: 'HyperGloss',
    description: 'High exposure gloss, K-beauty style',
    colors: ['#FCE7F3', '#FBCFE8'],
    intensity: 1.0,
  },
  {
    id: 'streetluxe',
    name: 'StreetLuxe',
    description: 'High contrast, film grain',
    colors: ['#1F2937', '#374151'],
    intensity: 0.8,
  },
  {
    id: 'vhs-rewind',
    name: 'VHS Rewind',
    description: 'Grain + color offset glitch',
    colors: ['#7C3AED', '#A855F7'],
    intensity: 0.9,
  },
  {
    id: 'monoloom',
    name: 'MonoLoom',
    description: 'High-fashion monochrome',
    colors: ['#000000', '#FFFFFF'],
    intensity: 0.7,
  },
];

interface FashionFiltersProps {
  selectedFilter: string;
  onFilterSelect: (filterId: string) => void;
  filterIntensity: number;
  onIntensityChange: (intensity: number) => void;
}

export default function FashionFilters({
  selectedFilter,
  onFilterSelect,
  filterIntensity,
  onIntensityChange,
}: FashionFiltersProps) {
  const [showIntensitySlider, setShowIntensitySlider] = useState(false);

  const selectedFilterData = FASHION_FILTERS.find(f => f.id === selectedFilter);

  return (
    <View style={styles.container}>
      {/* Filter Preview */}
      <View style={styles.previewContainer}>
        <Text style={styles.previewTitle}>Live Preview</Text>
        <View style={styles.previewBox}>
          {selectedFilterData && (
            <LinearGradient
              colors={selectedFilterData.colors}
              style={[styles.previewGradient, { opacity: filterIntensity }]}
            />
          )}
          <Text style={styles.previewText}>Fashion Shot</Text>
        </View>
      </View>

      {/* Filter Grid */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterGrid}
      >
        {FASHION_FILTERS.map((filter) => (
          <TouchableOpacity
            key={filter.id}
            style={[
              styles.filterItem,
              selectedFilter === filter.id && styles.selectedFilterItem
            ]}
            onPress={() => onFilterSelect(filter.id)}
            onLongPress={() => setShowIntensitySlider(true)}
          >
            <LinearGradient
              colors={filter.colors}
              style={styles.filterGradient}
            />
            <Text style={styles.filterName}>{filter.name}</Text>
            <Text style={styles.filterDescription}>{filter.description}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Intensity Slider */}
      {showIntensitySlider && selectedFilterData && (
        <View style={styles.intensityContainer}>
          <Text style={styles.intensityTitle}>Filter Intensity</Text>
          <View style={styles.sliderContainer}>
            <TouchableOpacity
              style={styles.sliderTrack}
              onPress={(event) => {
                const { locationX } = event.nativeEvent;
                const newIntensity = Math.max(0, Math.min(1, locationX / 200));
                onIntensityChange(newIntensity);
              }}
            >
              <View 
                style={[
                  styles.sliderFill, 
                  { width: `${filterIntensity * 100}%` }
                ]} 
              />
              <View 
                style={[
                  styles.sliderThumb, 
                  { left: `${filterIntensity * 100}%` }
                ]} 
              />
            </TouchableOpacity>
            <Text style={styles.intensityValue}>{Math.round(filterIntensity * 100)}%</Text>
          </View>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setShowIntensitySlider(false)}
          >
            <Text style={styles.closeButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onIntensityChange(0.5)}
        >
          <Text style={styles.actionText}>Reset</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onIntensityChange(1.0)}
        >
          <Text style={styles.actionText}>Full</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onFilterSelect('none')}
        >
          <Text style={styles.actionText}>None</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  previewTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
  },
  previewBox: {
    width: 120,
    height: 160,
    borderRadius: 12,
    backgroundColor: FASHION_THEME.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  previewGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  previewText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  filterGrid: {
    paddingHorizontal: 10,
    gap: 15,
  },
  filterItem: {
    width: 100,
    height: 120,
    borderRadius: 12,
    backgroundColor: FASHION_THEME.overlay,
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedFilterItem: {
    borderWidth: 2,
    borderColor: FASHION_THEME.primary,
  },
  filterGradient: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 8,
  },
  filterName: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 2,
  },
  filterDescription: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 10,
    textAlign: 'center',
  },
  intensityContainer: {
    backgroundColor: FASHION_THEME.overlay,
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
  },
  intensityTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 15,
  },
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  sliderTrack: {
    flex: 1,
    height: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 3,
    position: 'relative',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: FASHION_THEME.primary,
    borderRadius: 3,
  },
  sliderThumb: {
    position: 'absolute',
    top: -7,
    width: 20,
    height: 20,
    backgroundColor: FASHION_THEME.primary,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'white',
  },
  intensityValue: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    minWidth: 40,
    textAlign: 'center',
  },
  closeButton: {
    backgroundColor: FASHION_THEME.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    alignSelf: 'center',
    marginTop: 15,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  actionButton: {
    backgroundColor: FASHION_THEME.overlay,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  actionText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '500',
  },
});
