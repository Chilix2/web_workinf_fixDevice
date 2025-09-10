import React from 'react';
import { View, StyleSheet } from 'react-native';

type FullscreenWrapperProps = {
  children: React.ReactNode;
  style?: object;
};

const FullscreenWrapper: React.FC<FullscreenWrapperProps> = ({
  children,
  style,
}) => {
  return (
    <View style={[styles.wrapper, style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: 'black',
  },
});

export default FullscreenWrapper;