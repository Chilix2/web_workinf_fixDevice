import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { X, Check } from 'lucide-react-native';
import { responsiveSize } from '../../utils/screenUtils';

/**
 * UPVOTE/DOWNVOTE RULE:
 * - Upvotes and downvotes are independent counts (do not increase/decrease each other)
 * - Users can only vote once per item (either upvote OR downvote, not both)
 * - Each vote type maintains its own separate count
 */

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface FilterOption {
  id: string;
  label: string;
  selected: boolean;
}

interface FilterSection {
  id: string;
  title: string;
  options: FilterOption[];
  multiSelect: boolean;
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  onApplyFilters: (filters: Record<string, string[]>) => void;
  currentFilters?: Record<string, string[]>;
}

const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  onApplyFilters,
  currentFilters = {},
}) => {
  // Initialize filter sections with fashion filters
  const [filterSections, setFilterSections] = useState<FilterSection[]>([
    {
      id: 'themes',
      title: 'Themes',
      multiSelect: true,
      options: [
        { id: 'office', label: 'Office', selected: currentFilters.themes?.includes('office') || false },
        { id: 'festival', label: 'Festival', selected: currentFilters.themes?.includes('festival') || false },
        { id: 'outfits', label: 'Outfits', selected: currentFilters.themes?.includes('outfits') || false },
        { id: 'summer', label: 'Summer', selected: currentFilters.themes?.includes('summer') || false },
        { id: 'beach', label: 'Beach', selected: currentFilters.themes?.includes('beach') || false },
        { id: 'winter', label: 'Winter', selected: currentFilters.themes?.includes('winter') || false },
        { id: 'autumn', label: 'Autumn', selected: currentFilters.themes?.includes('autumn') || false },
        { id: 'spring', label: 'Spring', selected: currentFilters.themes?.includes('spring') || false },
        { id: 'summer_dress', label: 'Summer Dress', selected: currentFilters.themes?.includes('summer_dress') || false },
        { id: 'wedding', label: 'Wedding', selected: currentFilters.themes?.includes('wedding') || false },
      ],
    },
    {
      id: 'color',
      title: 'Color',
      multiSelect: true,
      options: [
        { id: 'black', label: 'Black', selected: currentFilters.color?.includes('black') || false },
        { id: 'white', label: 'White', selected: currentFilters.color?.includes('white') || false },
        { id: 'red', label: 'Red', selected: currentFilters.color?.includes('red') || false },
        { id: 'blue', label: 'Blue', selected: currentFilters.color?.includes('blue') || false },
        { id: 'green', label: 'Green', selected: currentFilters.color?.includes('green') || false },
        { id: 'pink', label: 'Pink', selected: currentFilters.color?.includes('pink') || false },
        { id: 'yellow', label: 'Yellow', selected: currentFilters.color?.includes('yellow') || false },
        { id: 'purple', label: 'Purple', selected: currentFilters.color?.includes('purple') || false },
      ],
    },
    {
      id: 'designers',
      title: 'Designers',
      multiSelect: true,
      options: [
        { id: 'most_upvotes', label: 'Most Upvotes', selected: currentFilters.designers?.includes('most_upvotes') || false },
        { id: 'most_downvotes', label: 'Most Downvotes', selected: currentFilters.designers?.includes('most_downvotes') || false },
        { id: 'most_preorder', label: 'Most Pre-Order', selected: currentFilters.designers?.includes('most_preorder') || false },
        { id: 'most_controversial', label: 'Most Controversial', selected: currentFilters.designers?.includes('most_controversial') || false },
      ],
    },
    {
      id: 'style',
      title: 'Style',
      multiSelect: true,
      options: [
        { id: 'casual', label: 'Casual', selected: currentFilters.style?.includes('casual') || false },
        { id: 'formal', label: 'Formal', selected: currentFilters.style?.includes('formal') || false },
        { id: 'streetwear', label: 'Streetwear', selected: currentFilters.style?.includes('streetwear') || false },
        { id: 'vintage', label: 'Vintage', selected: currentFilters.style?.includes('vintage') || false },
        { id: 'minimalist', label: 'Minimalist', selected: currentFilters.style?.includes('minimalist') || false },
        { id: 'bohemian', label: 'Bohemian', selected: currentFilters.style?.includes('bohemian') || false },
      ],
    },
    {
      id: 'occasion',
      title: 'Occasion',
      multiSelect: true,
      options: [
        { id: 'work', label: 'Work', selected: currentFilters.occasion?.includes('work') || false },
        { id: 'party', label: 'Party', selected: currentFilters.occasion?.includes('party') || false },
        { id: 'date', label: 'Date Night', selected: currentFilters.occasion?.includes('date') || false },
        { id: 'gym', label: 'Gym', selected: currentFilters.occasion?.includes('gym') || false },
        { id: 'beach', label: 'Beach', selected: currentFilters.occasion?.includes('beach') || false },
        { id: 'wedding', label: 'Wedding', selected: currentFilters.occasion?.includes('wedding') || false },
      ],
    },
    {
      id: 'availability',
      title: 'Availability',
      multiSelect: true,
      options: [
        { id: 'in_stock', label: 'In Stock', selected: currentFilters.availability?.includes('in_stock') || false },
        { id: 'on_sale', label: 'On Sale', selected: currentFilters.availability?.includes('on_sale') || false },
        { id: 'new_arrivals', label: 'New Arrivals', selected: currentFilters.availability?.includes('new_arrivals') || false },
        { id: 'limited_edition', label: 'Limited Edition', selected: currentFilters.availability?.includes('limited_edition') || false },
        { id: 'pre_order', label: 'Pre-Order', selected: currentFilters.availability?.includes('pre_order') || false },
      ],
    },
  ]);

  const handleOptionPress = (sectionId: string, optionId: string) => {
    setFilterSections(prevSections =>
      prevSections.map(section => {
        if (section.id !== sectionId) return section;

        return {
          ...section,
          options: section.options.map(option => {
            if (section.multiSelect) {
              // Multi-select: toggle the clicked option
              if (option.id === optionId) {
                return { ...option, selected: !option.selected };
              }
              return option;
            } else {
              // Single-select: only the clicked option should be selected
              return { ...option, selected: option.id === optionId };
            }
          }),
        };
      })
    );
  };

  const handleApplyFilters = () => {
    const filters: Record<string, string[]> = {};
    
    filterSections.forEach(section => {
      const selectedOptions = section.options
        .filter(option => option.selected)
        .map(option => option.id);
      
      if (selectedOptions.length > 0) {
        filters[section.id] = selectedOptions;
      }
    });

    onApplyFilters(filters);
    onClose();
  };

  const handleClearAll = () => {
    setFilterSections(prevSections =>
      prevSections.map(section => ({
        ...section,
        options: section.options.map(option => ({ ...option, selected: false })),
      }))
    );
  };

  const getSelectedCount = () => {
    return filterSections.reduce((total, section) => {
      return total + section.options.filter(option => option.selected).length;
    }, 0);
  };

  const renderFilterSection = (section: FilterSection) => (
    <View key={section.id} style={styles.section}>
      <Text style={styles.sectionTitle}>{section.title}</Text>
      <View style={styles.optionsContainer}>
        {section.options.map(option => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.optionButton,
              option.selected && styles.optionButtonSelected,
            ]}
            onPress={() => handleOptionPress(section.id, option.id)}
          >
            <Text style={[
              styles.optionText,
              option.selected && styles.optionTextSelected,
            ]}>
              {option.label}
            </Text>
            {option.selected && (
              <Check size={16} color="white" style={styles.checkIcon} />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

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
          {/* Header - Same as ShareModal */}
          <View style={styles.header}>
            <View style={styles.dragHandle} />
            <View style={styles.headerContent}>
              <Text style={styles.title}>Filters</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <X size={20} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Filter Content */}
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {filterSections.map(renderFilterSection)}
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.clearButton}
              onPress={handleClearAll}
            >
              <Text style={styles.clearButtonText}>Clear All</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApplyFilters}
            >
              <Text style={styles.applyButtonText}>
                Apply {getSelectedCount() > 0 ? `(${getSelectedCount()})` : ''}
              </Text>
            </TouchableOpacity>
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
    maxHeight: SCREEN_HEIGHT * 0.8,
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
  scrollView: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: 8,
  },
  optionButtonSelected: {
    backgroundColor: 'rgba(139, 92, 246, 0.8)',
    borderColor: 'rgba(139, 92, 246, 1)',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  optionTextSelected: {
    color: 'white',
    fontWeight: '600',
  },
  checkIcon: {
    marginLeft: 6,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    gap: 12,
  },
  clearButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  applyButton: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.9)',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});

export default FilterModal;
