import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { X, Check } from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export interface SortOption {
  id: string;
  label: string;
  description?: string;
}

interface SortModalProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (sortOption: SortOption) => void;
  currentSort: string;
  options?: SortOption[];
}

const defaultSortOptions: SortOption[] = [
  {
    id: 'relevance',
    label: 'Most Relevant',
    description: 'Best match for your search',
  },
  {
    id: 'newest',
    label: 'Newest First',
    description: 'Latest posts and designs',
  },
  {
    id: 'popular',
    label: 'Most Popular',
    description: 'Highest upvotes and engagement',
  },
  {
    id: 'trending',
    label: 'Trending',
    description: 'Currently popular items',
  },
  {
    id: 'designer_spotlight',
    label: 'Designer Spotlight',
    description: 'Featured designer content first',
  },
];

const SortModal: React.FC<SortModalProps> = ({
  visible,
  onClose,
  onSelect,
  currentSort,
  options = defaultSortOptions,
}) => {
  const handleSelect = (option: SortOption) => {
    onSelect(option);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={styles.backdrop} 
          activeOpacity={1} 
          onPress={onClose}
        />
        
        <BlurView intensity={60} style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.dragHandle} />
            <View style={styles.headerContent}>
              <Text style={styles.title}>Sort Results</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <X size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Sort Options */}
          <View style={styles.optionsContainer}>
            {options.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.optionItem,
                  currentSort === option.id && styles.selectedOption,
                ]}
                onPress={() => handleSelect(option)}
                activeOpacity={0.7}
              >
                <View style={styles.optionContent}>
                  <Text style={[
                    styles.optionLabel,
                    currentSort === option.id && styles.selectedOptionLabel,
                  ]}>
                    {option.label}
                  </Text>
                  {option.description && (
                    <Text style={[
                      styles.optionDescription,
                      currentSort === option.id && styles.selectedOptionDescription,
                    ]}>
                      {option.description}
                    </Text>
                  )}
                </View>
                
                {currentSort === option.id && (
                  <View style={styles.checkContainer}>
                    <Check size={20} color="rgba(139, 92, 246, 1)" />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </BlurView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  modalContainer: {
    backgroundColor: 'rgba(31, 41, 55, 0.98)',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: SCREEN_HEIGHT * 0.6,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderTopColor: 'rgba(139, 92, 246, 0.2)',
  },
  header: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  dragHandle: {
    width: 36,
    height: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 2.5,
    alignSelf: 'center',
    marginBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    position: 'relative',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    textAlign: 'center',
  },
  closeButton: {
    padding: 8,
    position: 'absolute',
    right: 8,
    top: -2,
  },
  optionsContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  selectedOption: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  optionContent: {
    flex: 1,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 2,
  },
  selectedOptionLabel: {
    color: 'white',
    fontWeight: '600',
  },
  optionDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.6)',
    lineHeight: 16,
  },
  selectedOptionDescription: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  checkContainer: {
    marginLeft: 12,
  },
});

export default SortModal;







