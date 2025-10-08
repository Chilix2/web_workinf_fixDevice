import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Badge, Check } from 'lucide-react-native';

interface VerificationBadgeProps {
  fontSize?: number; // Auto-size based on font size
  color?: string;
}

const VerificationBadge: React.FC<VerificationBadgeProps> = ({ 
  fontSize = 16, // Default font size
  color = '#FFD700' // Gold color
}) => {
  // Calculate badge size based on font size (approximately same height as capital letters)
  const badgeSize = Math.round(fontSize * 1.125); // ~18px for 16px font, ~14.6px for 13px font
  const checkSize = Math.round(badgeSize * 0.6); // Checkmark is 60% of badge size
  
  return (
    <View style={styles.container}>
      {/* Gold badge background */}
      <Badge 
        size={badgeSize}
        color={color}     // Gold frame/outline
        fill={color}      // Gold background fill
        strokeWidth={1}
      />
      {/* Black checkmark overlay */}
      <View style={[styles.checkmarkContainer, { width: badgeSize, height: badgeSize }]}>
        <Check 
          size={checkSize}
          color="black"     // Black checkmark
          strokeWidth={2.5}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    // Perfect vertical alignment with text baseline
    alignSelf: 'center',
    // Adjust to match text baseline height
    marginBottom: 2, // Small adjustment to align with text baseline
    position: 'relative',
  },
  checkmarkContainer: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    top: 0,
    left: 0,
  },
});

export default VerificationBadge;
