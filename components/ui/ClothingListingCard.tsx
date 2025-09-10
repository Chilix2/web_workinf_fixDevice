import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { Clock, Users, ArrowUpRight, Repeat, ShoppingBag } from 'lucide-react-native';
import { activeTheme } from '../../constants/themes';
import { getProfileImageStyle } from '../../utils/profileImageUtils';

interface ClothingListingCardProps {
  id: string;
  seller: {
    id: string;
    username: string;
    avatar: string;
    isDesigner?: boolean;
  };
  item: {
    name: string;
    image: string;
    brand: string;
    size: string;
  };
  listingType: 'auction' | 'buy' | 'swap';
  dcAmount: number;
  timeLeft?: string;
  bids?: number;
  condition?: string;
  swapFor?: string;
  tags: string[];
  timestamp: Date;
}

export function ClothingListingCard({
  seller,
  item,
  listingType,
  dcAmount,
  timeLeft,
  bids,
  condition,
  swapFor,
  tags,
}: ClothingListingCardProps) {
  const getListingTypeColor = () => {
    switch (listingType) {
      case 'auction':
        return '#FF6B35'; // Orange for auctions
      case 'buy':
        return activeTheme.colors.primary; // Purple for buy now
      case 'swap':
        return '#10B981'; // Green for swaps
      default:
        return activeTheme.colors.primary;
    }
  };

  const getListingTypeIcon = () => {
    switch (listingType) {
      case 'auction':
        return <Clock size={14} color="white" />;
      case 'buy':
        return <ShoppingBag size={14} color="white" />;
      case 'swap':
        return <Repeat size={14} color="white" />;
      default:
        return <ShoppingBag size={14} color="white" />;
    }
  };

  const getListingTypeText = () => {
    switch (listingType) {
      case 'auction':
        return 'Auction';
      case 'buy':
        return 'Buy Now';
      case 'swap':
        return 'Swap';
      default:
        return 'Buy Now';
    }
  };

  return (
    <TouchableOpacity style={styles.container}>
      <View style={styles.header}>
        {/* Username and Listing Type Tag aligned */}
        <View style={styles.headerTop}>
          <View style={styles.userInfo}>
            <Image source={{ uri: seller.avatar }} style={[styles.userAvatar, getProfileImageStyle(seller, 24)]} />
            <Text style={styles.username}>{seller.username}</Text>
          </View>
          
          <View style={[styles.listingTypeTag, { backgroundColor: getListingTypeColor() }]}>
            {getListingTypeIcon()}
            <Text style={styles.listingTypeText}>{getListingTypeText()}</Text>
          </View>
        </View>

        {/* Tags */}
        <View style={styles.tagsContainer}>
          {tags.slice(0, 2).map((tag, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.content}>
        {/* Item Details */}
        <View style={styles.itemDetails}>
          <Text style={styles.itemName} numberOfLines={1}>{item.name}</Text>
          <Text style={styles.itemBrand}>{item.brand} • Size {item.size}</Text>
          
          {/* Price/DC Amount */}
          <View style={styles.priceContainer}>
            {listingType === 'swap' ? (
              <View style={styles.swapInfo}>
                <Text style={styles.swapText}>Swap for:</Text>
                <Text style={styles.swapFor}>{swapFor}</Text>
              </View>
            ) : (
              <View style={styles.dcContainer}>
                <Text style={styles.dcAmount}>{dcAmount}</Text>
                <Text style={styles.dcLabel}>DC</Text>
              </View>
            )}
          </View>

          {/* Additional Info */}
          {listingType === 'auction' && timeLeft && (
            <View style={styles.auctionInfo}>
              <Clock size={12} color={activeTheme.colors.subtext} />
              <Text style={styles.timeLeft}>{timeLeft} left</Text>
              {bids && (
                <>
                  <Users size={12} color={activeTheme.colors.subtext} />
                  <Text style={styles.bidsText}>{bids} bids</Text>
                </>
              )}
            </View>
          )}

          {listingType === 'buy' && condition && (
            <View style={styles.conditionInfo}>
              <Text style={styles.conditionText}>Condition: {condition}</Text>
            </View>
          )}
        </View>

        {/* Clothing Item Image - positioned on the right */}
        <View style={styles.itemImageContainer}>
          <Image source={{ uri: item.image }} style={styles.itemImage} />
          <TouchableOpacity style={styles.actionButton}>
            <ArrowUpRight size={16} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    marginBottom: 12,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  userAvatar: {
    width: 24,
    height: 24,
    marginRight: 8,
  },
  username: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  listingTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  listingTypeText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  tagsContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  tag: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  tagText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '500',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  itemDetails: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  itemBrand: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    marginBottom: 8,
  },
  priceContainer: {
    marginBottom: 8,
  },
  dcContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  dcAmount: {
    color: activeTheme.colors.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  dcLabel: {
    color: activeTheme.colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  swapInfo: {
    flexDirection: 'column',
  },
  swapText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
  swapFor: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '600',
  },
  auctionInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeLeft: {
    color: activeTheme.colors.subtext,
    fontSize: 12,
    marginRight: 8,
  },
  bidsText: {
    color: activeTheme.colors.subtext,
    fontSize: 12,
  },
  conditionInfo: {
    marginTop: 4,
  },
  conditionText: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
  },
  itemImageContainer: {
    position: 'relative',
  },
  itemImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButton: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: activeTheme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});