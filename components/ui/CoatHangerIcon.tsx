import React from 'react';
import Svg, { Path, Circle } from 'react-native-svg';

interface CoatHangerIconProps {
  size?: number;
  color?: string;
}

export default function CoatHangerIcon({ 
  size = 24, 
  color = '#000000'
}: CoatHangerIconProps) {
  // Match Lucide icon standards: strokeWidth of 2, round caps and joins
  const strokeWidth = 2;
  
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Hook at the top - larger circle */}
      <Circle cx="12" cy="7" r="1.5" fill="none" stroke={color} strokeWidth={strokeWidth} />
      
      {/* Vertical line from hook to hanger */}
      <Path d="M12 8.5 L12 12" />
      
      {/* Hanger shoulders - larger curved shape filling more of the viewBox */}
      <Path d="M12 12 Q7 14 3 17 L3 19 L21 19 L21 17 Q17 14 12 12" />
      
      {/* Bottom bar - wider */}
      <Path d="M3 19 L21 19" />
    </Svg>
  );
}
