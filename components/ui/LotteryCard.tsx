import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar } from 'lucide-react-native';
import { useBasket } from '../../hooks/useBasket';
import { activeTheme } from '../../constants/themes';

interface LotteryCardProps {
  title: string;
  imageUrl: string;
  price: number;
  ticketLimit: number;
  ticketsOwned: number;
  totalTickets: number;
  drawDate: string;
  description: string;
  isPremium?: boolean;
}

export function LotteryCard({
  title,
  imageUrl,
  price,
  ticketLimit,
  ticketsOwned,
  totalTickets,
  drawDate,
  description,
  isPremium = false,
}: LotteryCardProps) {
  const { addItem } = useBasket();
  const ticketsRemaining = totalTickets - 45;
  const percentSold = ((totalTickets - ticketsRemaining) / totalTickets) * 100;

  const handleAddToBasket = () => {
    addItem({
      id: `lottery-${title.toLowerCase().replace(/\s+/g, "-")}`,
      name: title,
      icon: title.charAt(0),
      price,
      type: "lottery_ticket",
      status: "pending",
      imageUrl,
    });
  };

  const accentColor = isPremium ? "#DA972E" : activeTheme.colors.primary;

  return (
    <View style={[styles.container, { borderLeftColor: accentColor }]}>
      <View style={[styles.accent, { backgroundColor: accentColor }]} />
      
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
            <Text style={styles.priceSubtext}>per ticket</Text>
          </View>
        </LinearGradient>
      </View>

      <View style={styles.content}>
        <Text style={styles.description}>{description}</Text>

        <View style={styles.progressContainer}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Tickets to win</Text>
            <Text style={styles.progressValue}>{totalTickets}</Text>
          </View>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill,
                { 
                  width: `${percentSold}%`,
                  backgroundColor: accentColor,
                },
              ]} 
            />
          </View>
        </View>

        <View style={styles.footer}>
          <View style={styles.dateContainer}>
            <Calendar size={12} color={accentColor} />
            <Text style={styles.dateText}>{drawDate}</Text>
          </View>
          <Text style={styles.limitText}>
            Limit: {ticketLimit} tickets per user
          </Text>
        </View>
      </View>

      <TouchableOpacity 
        style={[styles.addButton, { backgroundColor: accentColor }]}
        onPress={handleAddToBasket}
      >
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
  },
  accent: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 64,
    height: 4,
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
  priceSubtext: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
  content: {
    padding: 16,
  },
  description: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
    marginBottom: 12,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
  },
  progressValue: {
    fontSize: 12,
    color: activeTheme.colors.text,
    fontWeight: '600',
  },
  progressBar: {
    height: 6,
    backgroundColor: activeTheme.colors.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: activeTheme.colors.border,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
  },
  limitText: {
    fontSize: 12,
    color: activeTheme.colors.subtext,
  },
  addButton: {
    padding: 16,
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