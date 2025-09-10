import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useBasket } from '../../hooks/useBasket';
import { activeTheme } from '../../constants/themes';

interface SubscriptionCardProps {
  tier: string;
  imageUrl: string;
  price: number;
  features: string[];
  isCurrentPlan: boolean;
}

export function SubscriptionCard({ tier, imageUrl, price, features, isCurrentPlan }: SubscriptionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { addItem } = useBasket();

  const handleAddToBasket = () => {
    addItem({
      id: `subscription-${tier.toLowerCase()}`,
      name: `${tier} Subscription`,
      icon: tier.charAt(0),
      price,
      type: "subscription",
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
          <Text style={styles.tierText}>{tier}</Text>
          <View style={styles.priceContainer}>
            <Text style={styles.priceIcon}>🪙</Text>
            <Text style={styles.priceText}>{price}</Text>
          </View>
        </LinearGradient>
      </View>

      {isCurrentPlan && (
        <View style={styles.currentPlanBadge}>
          <Text style={styles.currentPlanText}>Current</Text>
        </View>
      )}

      <View style={styles.content}>
        {features.slice(0, 1).map((feature, index) => (
          <View key={index} style={styles.featureItem}>
            <Text style={styles.checkmark}>✓</Text>
            <Text style={styles.featureText}>{feature}</Text>
          </View>
        ))}
        
        {features.length > 1 && !isExpanded && (
          <Text style={styles.moreFeatures}>+{features.length - 1} more features</Text>
        )}

        {isExpanded && (
          <View style={styles.expandedFeatures}>
            {features.slice(1).map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <Text style={styles.checkmark}>✓</Text>
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity
          style={styles.expandButton}
          onPress={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? (
            <ChevronUp size={12} color={activeTheme.colors.subtext} />
          ) : (
            <ChevronDown size={12} color={activeTheme.colors.subtext} />
          )}
          <Text style={styles.expandText}>
            {isExpanded ? 'Hide details' : 'Show details'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity style={styles.detailsButton}>
          <Text style={styles.detailsText}>Details</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addButton} onPress={handleAddToBasket}>
          <Text style={styles.addText}>Add to Cart</Text>
        </TouchableOpacity>
      </View>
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
  tierText: {
    color: 'white',
    fontSize: 24,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceIcon: {
    fontSize: 16,
  },
  priceText: {
    color: '#FFD700',
    fontSize: 18,
    fontWeight: '700',
  },
  currentPlanBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: activeTheme.colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  currentPlanText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  content: {
    padding: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 8,
  },
  checkmark: {
    color: activeTheme.colors.primary,
    marginTop: 2,
  },
  featureText: {
    fontSize: 14,
    color: activeTheme.colors.text,
    flex: 1,
  },
  moreFeatures: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
    marginTop: 4,
  },
  expandedFeatures: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: activeTheme.colors.border,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    marginTop: 12,
  },
  expandText: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
  },
  buttons: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: activeTheme.colors.border,
  },
  detailsButton: {
    flex: 1,
    padding: 16,
    backgroundColor: activeTheme.colors.card,
    alignItems: 'center',
  },
  detailsText: {
    color: activeTheme.colors.text,
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addButton: {
    flex: 1,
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