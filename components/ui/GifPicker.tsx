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
import FastImage from 'react-native-fast-image';
import { X, Search, Image as ImageIcon } from 'lucide-react-native';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');
const PICKER_HEIGHT = SCREEN_HEIGHT * 0.5; // 1/2 of screen height

// Sample trending GIFs (using reliable sources)
const TRENDING_GIFS = [
  {
    id: '1',
    url: 'https://media.giphy.com/media/MDJ9IbxxvDUQM/giphy.gif',
    title: 'Heart Eyes',
    preview: 'https://media.giphy.com/media/MDJ9IbxxvDUQM/200.gif',
  },
  {
    id: '2',
    url: 'https://media.giphy.com/media/QEYYlJqOaEhXrjTrOH/giphy.gif',
    title: 'Fire',
    preview: 'https://media.giphy.com/media/QEYYlJqOaEhXrjTrOH/200.gif',
  },
  {
    id: '3',
    url: 'https://media.giphy.com/media/7rj2ZgttvgomY/giphy.gif',
    title: 'Clap',
    preview: 'https://media.giphy.com/media/7rj2ZgttvgomY/200.gif',
  },
  {
    id: '4',
    url: 'https://media.giphy.com/media/26BRBKqUiq586bRVm/giphy.gif',
    title: 'Sparkle',
    preview: 'https://media.giphy.com/media/26BRBKqUiq586bRVm/200.gif',
  },
  {
    id: '5',
    url: 'https://media.giphy.com/media/3o6Zt6KHxJTbXCnSvu/giphy.gif',
    title: 'Love',
    preview: 'https://media.giphy.com/media/3o6Zt6KHxJTbXCnSvu/200.gif',
  },
  {
    id: '6',
    url: 'https://media.giphy.com/media/xT0xeJpnrWC4XWblEk/giphy.gif',
    title: 'Wow',
    preview: 'https://media.giphy.com/media/xT0xeJpnrWC4XWblEk/200.gif',
  },
  {
    id: '7',
    url: 'https://media.giphy.com/media/l1J9FiGxR61OcF2mI/giphy.gif',
    title: 'Thumbs Up',
    preview: 'https://media.giphy.com/media/l1J9FiGxR61OcF2mI/200.gif',
  },
  {
    id: '8',
    url: 'https://media.giphy.com/media/26u4cqiYI30juCOGY/giphy.gif',
    title: 'Dance',
    preview: 'https://media.giphy.com/media/26u4cqiYI30juCOGY/200.gif',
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
            <FastImage
              source={{ 
                uri: gif.preview,
                priority: FastImage.priority.normal,
                cache: FastImage.cacheControl.immutable
              }}
              style={styles.gifImage}
              resizeMode={FastImage.resizeMode.cover}
              onError={(error) => {
                console.log('GIF loading error:', error);
              }}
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
