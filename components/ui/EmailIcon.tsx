import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface EmailIconProps {
  width?: number;
  height?: number;
  color?: string;
}

const EmailIcon: React.FC<EmailIconProps> = ({ 
  width = 20, 
  height = 20, 
  color = '#ffffff' 
}) => {
  return (
    <Svg width={width} height={height} viewBox="0 0 24 24" fill="none">
      <Path
        d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
        stroke={color}
        strokeWidth="2"
        fill={color}
        fillOpacity="0.1"
      />
      <Path
        d="m22 6-10 7L2 6"
        stroke={color}
        strokeWidth="2"
        fill="none"
      />
    </Svg>
  );
};

export default EmailIcon;


