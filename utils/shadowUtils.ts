import { Platform } from 'react-native';

export function createTextShadow(color: string = 'rgba(0, 0, 0, 0.5)', offset: { x: number, y: number } = { x: 0, y: 2 }, blur: number = 4) {
  if (Platform.OS === 'web') {
    return {
      textShadow: `${offset.x}px ${offset.y}px ${blur}px ${color}`,
    } as any;
  }
  
  return {
    textShadowColor: color,
    textShadowOffset: offset,
    textShadowRadius: blur,
  } as any;
}

export function createBoxShadow(color: string = 'rgba(0, 0, 0, 0.1)', offset: { x: number, y: number } = { x: 0, y: 2 }, blur: number = 8, spread: number = 0) {
  if (Platform.OS === 'web') {
    return {
      boxShadow: `${offset.x}px ${offset.y}px ${blur}px ${spread}px ${color}`,
    };
  }
  
  return {
    shadowColor: color,
    shadowOffset: offset,
    shadowRadius: blur,
    shadowOpacity: 1,
    elevation: 5,
  };
}
