import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Dimensions,
  Modal,
  SafeAreaView,
} from 'react-native';
import { Image } from 'expo-image';
import { X, Search } from 'lucide-react-native';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const PICKER_HEIGHT = SCREEN_HEIGHT * 0.33; // 1/3 of screen height

// Sample trending GIFs (in a real app, these would come from Giphy API)
const TRENDING_GIFS = [
  {
    id: '1',
    url: 'https://media.giphy.com/media/l2YWvhVbYJzjJHKDe/giphy.gif',
    title: 'Heart Eyes',
    preview: 'https://media.giphy.com/media/l2YWvhVbYJzjJHKDe/200w.gif',
  },
  {
    id: '2',
    url: 'https://media.giphy.com/media/3o7TKU8RvQuomFfUUU/giphy.gif',
    title: 'Fire',
    preview: 'https://media.giphy.com/media/3o7TKU8RvQuomFfUUU/200w.gif',
  },
  {
    id: '3',
    url: 'https://media.giphy.com/media/l0HlNQ03J5JxX6lva/giphy.gif',
    title: 'Clap',
    preview: 'https://media.giphy.com/media/l0HlNQ03J5JxX6lva/200w.gif',
  },
  {
    id: '4',
    url: 'https://media.giphy.com/media/26BRv0ThflsHCqDrG/giphy.gif',
    title: 'Sparkle',
    preview: 'https://media.giphy.com/media/26BRv0ThflsHCqDrG/200w.gif',
  },
  {
    id: '5',
    url: 'https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/giphy.gif',
    title: 'Love',
    preview: 'https://media.giphy.com/media/xT9IgG50Fb7Mi0prBC/200w.gif',
  },
  {
    id: '6',
    url: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/giphy.gif',
    title: 'Wow',
    preview: 'https://media.giphy.com/media/26ufdipQqU2lhNA4g/200w.gif',
  },
];

interface GifPickerProps {
  isVisible: boolean;
  onClose: () => void;
  onGifSelect: (gifUrl: string) => void;
}

export default function GifPicker({ isVisible, onClose, onGifSelect }: GifPickerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [gifs, setGifs] = useState(TRENDING_GIFS);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    // In a real app, this would call Giphy API
    if (query.trim()) {
      // Filter trending GIFs for demo
      const filtered = TRENDING_GIFS.filter(gif => 
        gif.title.toLowerCase().includes(query.toLowerCase())
      );
      setGifs(filtered);
    } else {
      setGifs(TRENDING_GIFS);
    }
  };

  const handleGifSelect = (gif: typeof TRENDING_GIFS[0]) => {
    onGifSelect(gif.url);
    onClose();
  };

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Choose a GIF</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <X size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <Search size={20} color="#FFFFFF80" style={styles.searchIcon} />
              <TextInput
                value={searchQuery}
                onChangeText={handleSearch}
                placeholder="Search GIFs..."
                placeholderTextColor="#FFFFFF80"
                style={styles.searchInput}
              />
            </View>

            {/* GIF Grid */}
            <ScrollView 
              style={styles.gifGrid}
              contentContainerStyle={styles.gifGridContent}
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.gifRow}>
                {gifs.map((gif, index) => (
                  <TouchableOpacity
                    key={gif.id}
                    style={[
                      styles.gifItem,
                      { width: (SCREEN_WIDTH - 48) / 2 } // 2 columns with padding
                    ]}
                    onPress={() => handleGifSelect(gif)}
                  >
                    <Image
                      source={{ uri: gif.preview }}
                      style={styles.gifImage}
                      contentFit="cover"
                    />
                    <Text style={styles.gifTitle} numberOfLines={1}>
                      {gif.title}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </SafeAreaView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    height: PICKER_HEIGHT,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#FFFFFF',
    paddingVertical: 10,
  },
  gifGrid: {
    flex: 1,
    paddingHorizontal: 16,
  },
  gifGridContent: {
    paddingBottom: 16,
  },
  gifRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gifItem: {
    marginBottom: 12,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  gifImage: {
    width: '100%',
    height: 120,
  },
  gifTitle: {
    fontSize: 12,
    color: '#FFFFFF80',
    padding: 8,
    textAlign: 'center',
  },
});
