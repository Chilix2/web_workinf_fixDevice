export interface ClothingFit {
  id: string;
  label: string;
  description: string;
}

export interface ClothingColor {
  id: string;
  label: string;
  hex: string;
}

export interface ClothingFabric {
  id: string;
  label: string;
  description: string;
  properties: string[];
}

export interface ClothingSpeciality {
  id: string;
  label: string;
  description: string;
}

export const clothingFits: ClothingFit[] = [
  {
    id: 'slim',
    label: 'Slim Fit',
    description: 'Close-fitting silhouette that follows body contours'
  },
  {
    id: 'regular',
    label: 'Regular Fit',
    description: 'Standard comfortable fit with moderate room'
  },
  {
    id: 'relaxed',
    label: 'Relaxed Fit',
    description: 'Loose, comfortable fit with extra room'
  },
  {
    id: 'oversized',
    label: 'Oversized',
    description: 'Deliberately large, loose-fitting silhouette'
  },
  {
    id: 'tailored',
    label: 'Tailored',
    description: 'Precisely fitted to body measurements'
  },
  {
    id: 'cropped',
    label: 'Cropped',
    description: 'Shortened length for modern styling'
  }
];

export const clothingColors: ClothingColor[] = [
  { id: 'black', label: 'Black', hex: '#000000' },
  { id: 'white', label: 'White', hex: '#FFFFFF' },
  { id: 'navy', label: 'Navy Blue', hex: '#1B2951' },
  { id: 'red', label: 'Red', hex: '#DC2626' },
  { id: 'blue', label: 'Blue', hex: '#2563EB' },
  { id: 'green', label: 'Green', hex: '#16A34A' },
  { id: 'yellow', label: 'Yellow', hex: '#EAB308' },
  { id: 'purple', label: 'Purple', hex: '#9333EA' },
  { id: 'pink', label: 'Pink', hex: '#EC4899' },
  { id: 'orange', label: 'Orange', hex: '#EA580C' },
  { id: 'gray', label: 'Gray', hex: '#6B7280' },
  { id: 'brown', label: 'Brown', hex: '#92400E' },
  { id: 'beige', label: 'Beige', hex: '#D2B48C' },
  { id: 'cream', label: 'Cream', hex: '#F5F5DC' },
  { id: 'burgundy', label: 'Burgundy', hex: '#7F1D1D' },
  { id: 'olive', label: 'Olive', hex: '#65A30D' }
];

export const clothingFabrics: ClothingFabric[] = [
  {
    id: 'cotton',
    label: 'Cotton',
    description: 'Natural fiber that is breathable and comfortable',
    properties: ['Breathable', 'Soft', 'Durable', 'Easy Care']
  },
  {
    id: 'polyester',
    label: 'Polyester',
    description: 'Synthetic fiber known for durability and wrinkle resistance',
    properties: ['Wrinkle Resistant', 'Quick Dry', 'Durable', 'Color Retention']
  },
  {
    id: 'nylon',
    label: 'Nylon',
    description: 'Strong synthetic fiber with excellent elasticity',
    properties: ['Elastic', 'Strong', 'Lightweight', 'Quick Dry']
  },
  {
    id: 'wool',
    label: 'Wool',
    description: 'Natural fiber that provides excellent insulation',
    properties: ['Warm', 'Moisture Wicking', 'Odor Resistant', 'Natural']
  },
  {
    id: 'silk',
    label: 'Silk',
    description: 'Luxurious natural fiber with smooth texture',
    properties: ['Smooth', 'Lustrous', 'Temperature Regulating', 'Hypoallergenic']
  },
  {
    id: 'linen',
    label: 'Linen',
    description: 'Natural fiber perfect for warm weather',
    properties: ['Breathable', 'Cool', 'Absorbent', 'Natural']
  },
  {
    id: 'denim',
    label: 'Denim',
    description: 'Sturdy cotton twill fabric',
    properties: ['Durable', 'Versatile', 'Classic', 'Ages Well']
  },
  {
    id: 'spandex',
    label: 'Spandex/Elastane',
    description: 'Highly elastic synthetic fiber',
    properties: ['Stretchy', 'Form Fitting', 'Recovery', 'Flexible']
  }
];

export const clothingSpecialities: ClothingSpeciality[] = [
  {
    id: 'zipper',
    label: 'Zipper Details',
    description: 'Functional or decorative zipper elements'
  },
  {
    id: 'buttons',
    label: 'Button Details',
    description: 'Special button designs or placements'
  },
  {
    id: 'pockets',
    label: 'Functional Pockets',
    description: 'Practical pocket designs and placements'
  },
  {
    id: 'embroidery',
    label: 'Embroidery',
    description: 'Decorative stitched patterns or designs'
  },
  {
    id: 'prints',
    label: 'Printed Patterns',
    description: 'Screen printed or digital print designs'
  },
  {
    id: 'pleats',
    label: 'Pleated Details',
    description: 'Folded fabric elements for texture'
  },
  {
    id: 'ruffles',
    label: 'Ruffle Details',
    description: 'Gathered fabric for feminine touches'
  },
  {
    id: 'cutouts',
    label: 'Strategic Cutouts',
    description: 'Intentional openings for modern styling'
  },
  {
    id: 'asymmetric',
    label: 'Asymmetric Design',
    description: 'Uneven or off-center design elements'
  },
  {
    id: 'layered',
    label: 'Layered Construction',
    description: 'Multiple fabric layers for depth'
  },
  {
    id: 'reversible',
    label: 'Reversible',
    description: 'Can be worn on both sides'
  },
  {
    id: 'convertible',
    label: 'Convertible',
    description: 'Can be styled in multiple ways'
  }
];

// Helper functions for designers to use
export const getFitById = (id: string): ClothingFit | undefined => {
  return clothingFits.find(fit => fit.id === id);
};

export const getColorById = (id: string): ClothingColor | undefined => {
  return clothingColors.find(color => color.id === id);
};

export const getFabricById = (id: string): ClothingFabric | undefined => {
  return clothingFabrics.find(fabric => fabric.id === id);
};

export const getSpecialityById = (id: string): ClothingSpeciality | undefined => {
  return clothingSpecialities.find(speciality => speciality.id === id);
};

export interface ClothingType {
  id: string;
  label: string;
}

export const clothingTypes: ClothingType[] = [
  { id: 't-shirt', label: 'T-Shirt' },
  { id: 'dress', label: 'Dress' },
  { id: 'pants', label: 'Pants' },
  { id: 'jacket', label: 'Jacket' },
  { id: 'skirt', label: 'Skirt' },
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'shorts', label: 'Shorts' },
  { id: 'sweater', label: 'Sweater' },
  { id: 'blouse', label: 'Blouse' },
  { id: 'jeans', label: 'Jeans' },
];

export interface SustainableProductionOption {
  id: string;
  label: string;
  icon: string;
}

export const sustainableProductionOptions: SustainableProductionOption[] = [
  { id: 'eco-friendly', label: 'Eco-Friendly', icon: 'leaf' },
  { id: 'recycled', label: 'Recycled Materials', icon: 'recycle' },
  { id: 'organic', label: 'Organic Cotton', icon: 'organic' },
  { id: 'fair-trade', label: 'Fair Trade', icon: 'handshake' },
  { id: 'zero-waste', label: 'Zero Waste', icon: 'trash-2' },
  { id: 'renewable-energy', label: 'Renewable Energy', icon: 'zap' },
];

export const getClothingTypeById = (id: string): ClothingType | undefined => {
  return clothingTypes.find(type => type.id === id);
};

export const getSustainableProductionOptionById = (id: string): SustainableProductionOption | undefined => {
  return sustainableProductionOptions.find(option => option.id === id);
};