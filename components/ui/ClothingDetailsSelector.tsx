import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Check } from 'lucide-react-native';
import { 
  clothingFits, 
  clothingColors, 
  clothingFabrics, 
  clothingSpecialities,
  ClothingFit,
  ClothingColor,
  ClothingFabric,
  ClothingSpeciality
} from '../../constants/clothingDetails';
import { activeTheme } from '../../constants/themes';

interface ClothingDetailsSelectorProps {
  selectedFit?: string;
  selectedColors?: string[];
  selectedFabric?: string;
  selectedSpecialities?: string[];
  onFitChange?: (fit: string) => void;
  onColorsChange?: (colors: string[]) => void;
  onFabricChange?: (fabric: string) => void;
  onSpecialitiesChange?: (specialities: string[]) => void;
  maxColors?: number;
  maxSpecialities?: number;
}

export const ClothingDetailsSelector: React.FC<ClothingDetailsSelectorProps> = ({
  selectedFit,
  selectedColors = [],
  selectedFabric,
  selectedSpecialities = [],
  onFitChange,
  onColorsChange,
  onFabricChange,
  onSpecialitiesChange,
  maxColors = 3,
  maxSpecialities = 3,
}) => {
  const renderFitSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Fit</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.horizontalList}>
          {clothingFits.map((fit) => (
            <TouchableOpacity
              key={fit.id}
              style={[
                styles.fitItem,
                selectedFit === fit.id && styles.selectedItem
              ]}
              onPress={() => onFitChange?.(fit.id)}
            >
              <Text style={[
                styles.fitLabel,
                selectedFit === fit.id && styles.selectedText
              ]}>
                {fit.label}
              </Text>
              {selectedFit === fit.id && (
                <Check size={16} color="white" style={styles.checkIcon} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const renderColorSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        Colors {selectedColors.length > 0 && `(${selectedColors.length}/${maxColors})`}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.horizontalList}>
          {clothingColors.map((color) => {
            const isSelected = selectedColors.includes(color.id);
            const canSelect = selectedColors.length < maxColors || isSelected;
            
            return (
              <TouchableOpacity
                key={color.id}
                style={[
                  styles.colorItem,
                  !canSelect && styles.disabledItem
                ]}
                onPress={() => {
                  if (!canSelect) return;
                  
                  const newColors = isSelected
                    ? selectedColors.filter(c => c !== color.id)
                    : [...selectedColors, color.id];
                  onColorsChange?.(newColors);
                }}
                disabled={!canSelect}
              >
                <View style={[
                  styles.colorSwatch,
                  { backgroundColor: color.hex },
                  isSelected && styles.selectedColorSwatch
                ]}>
                  {isSelected && (
                    <Check size={16} color={color.hex === '#FFFFFF' ? '#000' : '#FFF'} />
                  )}
                </View>
                <Text style={[
                  styles.colorLabel,
                  !canSelect && styles.disabledText
                ]}>
                  {color.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );

  const renderFabricSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Fabric</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.horizontalList}>
          {clothingFabrics.map((fabric) => (
            <TouchableOpacity
              key={fabric.id}
              style={[
                styles.fabricItem,
                selectedFabric === fabric.id && styles.selectedItem
              ]}
              onPress={() => onFabricChange?.(fabric.id)}
            >
              <Text style={[
                styles.fabricLabel,
                selectedFabric === fabric.id && styles.selectedText
              ]}>
                {fabric.label}
              </Text>
              <Text style={[
                styles.fabricDescription,
                selectedFabric === fabric.id && styles.selectedSubtext
              ]}>
                {fabric.properties.slice(0, 2).join(', ')}
              </Text>
              {selectedFabric === fabric.id && (
                <Check size={16} color="white" style={styles.checkIcon} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const renderSpecialitiesSelector = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>
        Specialities {selectedSpecialities.length > 0 && `(${selectedSpecialities.length}/${maxSpecialities})`}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.horizontalList}>
          {clothingSpecialities.map((speciality) => {
            const isSelected = selectedSpecialities.includes(speciality.id);
            const canSelect = selectedSpecialities.length < maxSpecialities || isSelected;
            
            return (
              <TouchableOpacity
                key={speciality.id}
                style={[
                  styles.specialityItem,
                  isSelected && styles.selectedItem,
                  !canSelect && styles.disabledItem
                ]}
                onPress={() => {
                  if (!canSelect) return;
                  
                  const newSpecialities = isSelected
                    ? selectedSpecialities.filter(s => s !== speciality.id)
                    : [...selectedSpecialities, speciality.id];
                  onSpecialitiesChange?.(newSpecialities);
                }}
                disabled={!canSelect}
              >
                <Text style={[
                  styles.specialityLabel,
                  isSelected && styles.selectedText,
                  !canSelect && styles.disabledText
                ]}>
                  {speciality.label}
                </Text>
                {isSelected && (
                  <Check size={16} color="white" style={styles.checkIcon} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderFitSelector()}
      {renderColorSelector()}
      {renderFabricSelector()}
      {renderSpecialitiesSelector()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: activeTheme.colors.card,
    borderRadius: 16,
    padding: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  horizontalList: {
    flexDirection: 'row',
    gap: 12,
  },
  fitItem: {
    backgroundColor: activeTheme.colors.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 100,
  },
  fitLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: activeTheme.colors.text,
  },
  colorItem: {
    alignItems: 'center',
    minWidth: 80,
  },
  colorSwatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: activeTheme.colors.border,
  },
  selectedColorSwatch: {
    borderColor: activeTheme.colors.primary,
    borderWidth: 3,
  },
  colorLabel: {
    fontSize: 12,
    color: activeTheme.colors.text,
    textAlign: 'center',
  },
  fabricItem: {
    backgroundColor: activeTheme.colors.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
    minWidth: 120,
    position: 'relative',
  },
  fabricLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: activeTheme.colors.text,
    marginBottom: 4,
  },
  fabricDescription: {
    fontSize: 11,
    color: activeTheme.colors.subtext,
    lineHeight: 14,
  },
  specialityItem: {
    backgroundColor: activeTheme.colors.background,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: activeTheme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 100,
  },
  specialityLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: activeTheme.colors.text,
  },
  selectedItem: {
    backgroundColor: activeTheme.colors.primary,
    borderColor: activeTheme.colors.primary,
  },
  selectedText: {
    color: 'white',
  },
  selectedSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
  },
  disabledItem: {
    opacity: 0.5,
  },
  disabledText: {
    color: activeTheme.colors.subtext,
  },
  checkIcon: {
    marginLeft: 8,
  },
});