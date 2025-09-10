import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useBasket } from '../../hooks/useBasket';
import { activeTheme } from '../../constants/themes';

interface BundleCardProps {
  title: string;
  imageUrl: string;
  price: number;
}

export function BundleCard({ title, imageUrl, price }: BundleCardProps) {
  const { addItem } = useBasket();

  const handleAddToBasket = () => {
    addItem({
      id: `bundle-${title.toLowerCase().replace(/\s+/g, "-")}`,
      name: title,
      icon: title.charAt(0),
      price,
      type: "bundle",
      status: "pending",
      imageUrl,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.accent} />
      
      <View style={styles.imageContainer}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.imageOverlay}
        >
          <Text style={styles.title}>{title}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.priceIcon}>🪙</Text>
            <Text style={styles.priceText}>{price}</Text>
          </View>
        </LinearGradient>
      </View>

      <TouchableOpacity style={styles.addButton} onPress={handleAddToBasket}>
        <Text style={styles.addText}>Add to Cart</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
    borderLeftWidth: 4,
    borderLeftColor: activeTheme.colors.primary,
  },
  accent: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 64,
    height: 4,
    backgroundColor: activeTheme.colors.primary,
  },
  imageContainer: {
    height: 180,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  title: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  priceIcon: {
    fontSize: 16,
  },
  priceText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: '700',
  },
  addButton: {
    padding: 16,
    backgroundColor: activeTheme.colors.primary,
    alignItems: 'center',
  },
  addText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});