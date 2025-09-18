import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  TextInput,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Video, ResizeMode } from 'expo-av';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {
  ArrowLeft,
  Type,
  Palette,
  Smile,
  Image as ImageIcon,
  Crop,
  RotateCw,
  Save,
  Share2,
  Sparkles,
  Layers,
  Settings,
  X,
  Plus,
  Minus,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

// Fashion theme colors
const FASHION_THEME = {
  primary: '#D6C1FF',
  secondary: '#6B3ACF',
  accent: '#FF85A1',
  dark: '#111111',
  light: '#E6E6E6',
  overlay: 'rgba(0, 0, 0, 0.3)',
};

// Fashion fonts
const FASHION_FONTS = [
  { id: 'playfair', name: 'Playfair Display', weight: '400' },
  { id: 'anton', name: 'Anton', weight: '400' },
  { id: 'sora', name: 'Sora', weight: '600' },
  { id: 'didot', name: 'Didot', weight: '400' },
  { id: 'dm-serif', name: 'DM Serif Display', weight: '400' },
];

// Fashion stickers and tags
const FASHION_STICKERS = [
  { id: 'drop1', text: 'Drop 1', emoji: '🔥' },
  { id: 'lookoftheday', text: 'Look of the Day', emoji: '👗' },
  { id: 'runwayready', text: 'Runway Ready', emoji: '✨' },
  { id: 'styledbyme', text: 'Styled by Me', emoji: '💅' },
  { id: 'streetsnap', text: 'Street Snap', emoji: '📸' },
  { id: 'fire', text: '🔥', emoji: '' },
  { id: 'sparkle', text: '✨', emoji: '' },
  { id: 'heart', text: '🖤', emoji: '' },
  { id: 'star', text: '⭐', emoji: '' },
];

// Editor tools
const EDITOR_TOOLS = [
  { id: 'text', name: 'Text', icon: Type },
  { id: 'draw', name: 'Draw', icon: Palette },
  { id: 'stickers', name: 'Stickers', icon: Smile },
  { id: 'frames', name: 'Frames', icon: ImageIcon },
  { id: 'effects', name: 'Effects', icon: Sparkles },
  { id: 'adjust', name: 'Adjust', icon: Settings },
];

export default function CreativeEditor() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { imageUri, mediaUri, mediaType } = useLocalSearchParams<{ 
    imageUri?: string; 
    mediaUri?: string; 
    mediaType?: 'image' | 'video';
  }>();
  
  // Use mediaUri if available, otherwise fall back to imageUri
  const currentMediaUri = mediaUri || imageUri;
  const currentMediaType = mediaType || 'image';
  
  // State
  const [activeTool, setActiveTool] = useState('text');
  const [textElements, setTextElements] = useState<any[]>([]);
  const [stickers, setStickers] = useState<any[]>([]);
  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [selectedFont, setSelectedFont] = useState(FASHION_FONTS[0]);
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [showColorPicker, setShowColorPicker] = useState(false);
  
  // Animations
  const toolPanelTranslate = useSharedValue(0);
  const colorPickerTranslate = useSharedValue(height);

  // Add text element
  const addTextElement = () => {
    if (!textInput.trim()) return;
    
    const newText = {
      id: `text_${Date.now()}`,
      text: textInput,
      font: selectedFont,
      color: textColor,
      position: { x: width / 2 - 50, y: height / 2 - 25 },
      scale: 1,
      rotation: 0,
    };
    
    setTextElements([...textElements, newText]);
    setTextInput('');
    setSelectedElement(newText.id);
  };

  // Add sticker
  const addSticker = (sticker: any) => {
    const newSticker = {
      id: `sticker_${Date.now()}`,
      ...sticker,
      position: { x: width / 2 - 25, y: height / 2 - 25 },
      scale: 1,
      rotation: 0,
    };
    
    setStickers([...stickers, newSticker]);
    setSelectedElement(newSticker.id);
  };

  // Save and submit
  const saveAndSubmit = () => {
    Alert.alert(
      'Submit to Challenge',
      'Your fashion shot is ready! Submit to the daily challenge?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Submit', 
          onPress: () => {
            // Navigate to challenge submission
            router.push('/challenges/submit');
          }
        },
      ]
    );
  };

  // Color options
  const colorOptions = [
    '#FFFFFF', '#000000', '#D6C1FF', '#6B3ACF', '#FF85A1',
    '#FFD700', '#00CED1', '#FF69B4', '#32CD32', '#FF4500',
  ];

  return (
    <View style={styles.container}>
      {/* Media Canvas */}
      <View style={styles.canvas}>
        {currentMediaType === 'video' ? (
          <Video
            source={{ uri: currentMediaUri }}
            style={styles.image}
            shouldPlay={true}
            isLooping={true}
            isMuted={true}
            resizeMode={ResizeMode.COVER}
            useNativeControls={false}
          />
        ) : (
          <Image
            source={{ uri: currentMediaUri }}
            style={styles.image}
            contentFit="cover"
          />
        )}
        
        {/* Text Elements */}
        {textElements.map((element) => (
          <TouchableOpacity
            key={element.id}
            style={[
              styles.textElement,
              {
                left: element.position.x,
                top: element.position.y,
                transform: [
                  { scale: element.scale },
                  { rotate: `${element.rotation}deg` }
                ],
              },
              selectedElement === element.id && styles.selectedElement,
            ]}
            onPress={() => setSelectedElement(element.id)}
          >
            <Text
              style={[
                styles.textContent,
                {
                  fontFamily: element.font.name,
                  fontWeight: element.font.weight,
                  color: element.color,
                },
              ]}
            >
              {element.text}
            </Text>
          </TouchableOpacity>
        ))}
        
        {/* Stickers */}
        {stickers.map((sticker) => (
          <TouchableOpacity
            key={sticker.id}
            style={[
              styles.stickerElement,
              {
                left: sticker.position.x,
                top: sticker.position.y,
                transform: [
                  { scale: sticker.scale },
                  { rotate: `${sticker.rotation}deg` }
                ],
              },
              selectedElement === sticker.id && styles.selectedElement,
            ]}
            onPress={() => setSelectedElement(sticker.id)}
          >
            <Text style={styles.stickerContent}>
              {sticker.emoji} {sticker.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Top Bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.topButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="white" />
        </TouchableOpacity>
        
        <View style={styles.topCenter}>
          <Text style={styles.title}>Creative Editor</Text>
        </View>
        
        <View style={styles.topRight}>
          <TouchableOpacity style={styles.topButton} onPress={saveAndSubmit}>
            <Share2 size={24} color={FASHION_THEME.primary} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Tool Panel */}
      <View style={styles.toolPanel}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {EDITOR_TOOLS.map((tool) => (
            <TouchableOpacity
              key={tool.id}
              style={[
                styles.toolButton,
                activeTool === tool.id && styles.activeToolButton
              ]}
              onPress={() => setActiveTool(tool.id)}
            >
              <tool.icon 
                size={24} 
                color={activeTool === tool.id ? FASHION_THEME.primary : 'white'} 
              />
              <Text style={[
                styles.toolText,
                activeTool === tool.id && styles.activeToolText
              ]}>
                {tool.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tool Content */}
      <View style={styles.toolContent}>
        {activeTool === 'text' && (
          <View style={styles.textTool}>
            <TextInput
              style={styles.textInput}
              placeholder="Add fashion text..."
              placeholderTextColor="rgba(255, 255, 255, 0.6)"
              value={textInput}
              onChangeText={setTextInput}
              onSubmitEditing={addTextElement}
            />
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {FASHION_FONTS.map((font) => (
                <TouchableOpacity
                  key={font.id}
                  style={[
                    styles.fontButton,
                    selectedFont.id === font.id && styles.selectedFontButton
                  ]}
                  onPress={() => setSelectedFont(font)}
                >
                  <Text style={[
                    styles.fontPreview,
                    { fontFamily: font.name, fontWeight: font.weight }
                  ]}>
                    Aa
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {colorOptions.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorButton,
                    { backgroundColor: color },
                    textColor === color && styles.selectedColorButton
                  ]}
                  onPress={() => setTextColor(color)}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {activeTool === 'stickers' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {FASHION_STICKERS.map((sticker) => (
              <TouchableOpacity
                key={sticker.id}
                style={styles.stickerButton}
                onPress={() => addSticker(sticker)}
              >
                <Text style={styles.stickerButtonText}>
                  {sticker.emoji} {sticker.text}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {activeTool === 'effects' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['Glow', 'Shadow', 'Blur', 'Vintage', 'Neon', 'Grain'].map((effect) => (
              <TouchableOpacity key={effect} style={styles.effectButton}>
                <Sparkles size={20} color="white" />
                <Text style={styles.effectText}>{effect}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}

        {activeTool === 'adjust' && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['Brightness', 'Contrast', 'Saturation', 'Temperature', 'Tint'].map((adjust) => (
              <TouchableOpacity key={adjust} style={styles.adjustButton}>
                <Settings size={20} color="white" />
                <Text style={styles.adjustText}>{adjust}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>

      {/* Bottom Actions */}
      <View style={[styles.bottomActions, { paddingBottom: insets.bottom + 20 }]}>
        <TouchableOpacity style={styles.actionButton}>
          <RotateCw size={24} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Crop size={24} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Layers size={24} color="white" />
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.submitButton}
          onPress={saveAndSubmit}
        >
          <LinearGradient
            colors={[FASHION_THEME.primary, FASHION_THEME.secondary]}
            style={styles.submitGradient}
          >
            <Text style={styles.submitText}>Submit to Challenge</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FASHION_THEME.dark,
  },
  canvas: {
    flex: 1,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  textElement: {
    position: 'absolute',
    padding: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  textContent: {
    fontSize: 18,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  stickerElement: {
    position: 'absolute',
    padding: 8,
    backgroundColor: FASHION_THEME.overlay,
    borderRadius: 20,
    minWidth: 50,
    alignItems: 'center',
  },
  stickerContent: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
  },
  selectedElement: {
    borderWidth: 2,
    borderColor: FASHION_THEME.primary,
    borderRadius: 8,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    zIndex: 10,
  },
  topButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: FASHION_THEME.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topCenter: {
    flex: 1,
    alignItems: 'center',
  },
  topRight: {
    flexDirection: 'row',
    gap: 10,
  },
  title: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  toolPanel: {
    position: 'absolute',
    bottom: 200,
    left: 0,
    right: 0,
    backgroundColor: FASHION_THEME.overlay,
    paddingVertical: 15,
  },
  toolButton: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 20,
  },
  activeToolButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  toolText: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
  },
  activeToolText: {
    color: FASHION_THEME.primary,
    fontWeight: '600',
  },
  toolContent: {
    position: 'absolute',
    bottom: 120,
    left: 0,
    right: 0,
    backgroundColor: FASHION_THEME.overlay,
    paddingVertical: 15,
    paddingHorizontal: 20,
  },
  textTool: {
    gap: 15,
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    color: 'white',
    fontSize: 16,
  },
  fontButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  selectedFontButton: {
    backgroundColor: FASHION_THEME.primary,
  },
  fontPreview: {
    fontSize: 18,
    color: 'white',
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedColorButton: {
    borderColor: 'white',
  },
  stickerButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  stickerButtonText: {
    color: 'white',
    fontSize: 14,
  },
  effectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    gap: 5,
  },
  effectText: {
    color: 'white',
    fontSize: 14,
  },
  adjustButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
    gap: 5,
  },
  adjustText: {
    color: 'white',
    fontSize: 14,
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  actionButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: FASHION_THEME.overlay,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButton: {
    flex: 1,
    marginLeft: 20,
  },
  submitGradient: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    alignItems: 'center',
  },
  submitText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
