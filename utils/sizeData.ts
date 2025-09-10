/**
 * Size data for clothing items with country-specific conversions
 */

export interface SizeItem {
  category: string;
  isMandatory: boolean;
  displayOrder: number;
  hasCountryVariants?: boolean;
}

export interface SizeOption {
  eu?: string;
  uk?: string;
  us?: string;
  universal?: string;
  display: string;
}

// Mandatory sizes by gender
export const MANDATORY_SIZES = {
  female: [
    { category: 'T-Shirt', isMandatory: true, displayOrder: 1 },
    { category: 'Pullover', isMandatory: true, displayOrder: 2 },
    { category: 'Jacket', isMandatory: true, displayOrder: 3 },
    { category: 'Jeans', isMandatory: true, displayOrder: 4 },
    { category: 'Tops', isMandatory: true, displayOrder: 5 },
    { category: 'Shoes', isMandatory: true, displayOrder: 6, hasCountryVariants: true },
    { category: 'Leggings', isMandatory: true, displayOrder: 7 },
    // Non-mandatory
    { category: 'Dress', isMandatory: false, displayOrder: 8 },
    { category: 'Skirt', isMandatory: false, displayOrder: 9 },
    { category: 'Blazer', isMandatory: false, displayOrder: 10 },
    { category: 'Coat', isMandatory: false, displayOrder: 11 },
    { category: 'Shorts', isMandatory: false, displayOrder: 12 },
  ],
  male: [
    { category: 'T-Shirt', isMandatory: true, displayOrder: 1 },
    { category: 'Pullover', isMandatory: true, displayOrder: 2 },
    { category: 'Jacket', isMandatory: true, displayOrder: 3 },
    { category: 'Jeans', isMandatory: true, displayOrder: 4 },
    { category: 'Shoes', isMandatory: true, displayOrder: 5, hasCountryVariants: true },
    { category: 'Underwear', isMandatory: true, displayOrder: 6 },
    { category: 'Business Shirts', isMandatory: true, displayOrder: 7 },
    { category: 'Casual Shirts', isMandatory: true, displayOrder: 8 },
    // Non-mandatory
    { category: 'Suit', isMandatory: false, displayOrder: 9 },
    { category: 'Coat', isMandatory: false, displayOrder: 10 },
    { category: 'Shorts', isMandatory: false, displayOrder: 11 },
    { category: 'Sweater', isMandatory: false, displayOrder: 12 },
  ]
};

// Standard clothing sizes
export const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

// Jeans/Pants sizes
export const JEANS_SIZES = {
  female: ['24', '25', '26', '27', '28', '29', '30', '31', '32', '34', '36'],
  male: ['28', '29', '30', '31', '32', '33', '34', '36', '38', '40', '42']
};

// Business shirt sizes (collar sizes)
export const BUSINESS_SHIRT_SIZES = {
  female: ['32', '34', '36', '38', '40', '42', '44', '46'],
  male: ['37', '38', '39', '40', '41', '42', '43', '44', '45', '46']
};

// Blazer/Suit jacket sizes
export const BLAZER_SIZES = {
  female: ['32', '34', '36', '38', '40', '42', '44', '46', '48'],
  male: ['44', '46', '48', '50', '52', '54', '56', '58', '60']
};

// Coat sizes (similar to blazers but can be larger)
export const COAT_SIZES = {
  female: ['32', '34', '36', '38', '40', '42', '44', '46', '48', '50'],
  male: ['44', '46', '48', '50', '52', '54', '56', '58', '60', '62']
};

// Dress sizes
export const DRESS_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '32', '34', '36', '38', '40', '42', '44', '46'];

// Underwear sizes
export const UNDERWEAR_SIZES = {
  female: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  male: ['XS', 'S', 'M', 'L', 'XL', 'XXL']
};

// Shoe sizes with conversions
export const SHOE_SIZES: SizeOption[] = [
  // Women's sizes
  { eu: '35', uk: '2', us: '4', display: '35 (EU) / 2 (UK) / 4 (US)' },
  { eu: '35.5', uk: '2.5', us: '4.5', display: '35.5 (EU) / 2.5 (UK) / 4.5 (US)' },
  { eu: '36', uk: '3', us: '5', display: '36 (EU) / 3 (UK) / 5 (US)' },
  { eu: '36.5', uk: '3.5', us: '5.5', display: '36.5 (EU) / 3.5 (UK) / 5.5 (US)' },
  { eu: '37', uk: '4', us: '6', display: '37 (EU) / 4 (UK) / 6 (US)' },
  { eu: '37.5', uk: '4.5', us: '6.5', display: '37.5 (EU) / 4.5 (UK) / 6.5 (US)' },
  { eu: '38', uk: '5', us: '7', display: '38 (EU) / 5 (UK) / 7 (US)' },
  { eu: '38.5', uk: '5.5', us: '7.5', display: '38.5 (EU) / 5.5 (UK) / 7.5 (US)' },
  { eu: '39', uk: '6', us: '8', display: '39 (EU) / 6 (UK) / 8 (US)' },
  { eu: '40', uk: '6.5', us: '8.5', display: '40 (EU) / 6.5 (UK) / 8.5 (US)' },
  { eu: '41', uk: '7', us: '9', display: '41 (EU) / 7 (UK) / 9 (US)' },
  { eu: '42', uk: '8', us: '10', display: '42 (EU) / 8 (UK) / 10 (US)' },
  // Men's sizes
  { eu: '39', uk: '5.5', us: '6', display: '39 (EU) / 5.5 (UK) / 6 (US)' },
  { eu: '40', uk: '6', us: '7', display: '40 (EU) / 6 (UK) / 7 (US)' },
  { eu: '41', uk: '7', us: '8', display: '41 (EU) / 7 (UK) / 8 (US)' },
  { eu: '42', uk: '8', us: '9', display: '42 (EU) / 8 (UK) / 9 (US)' },
  { eu: '43', uk: '9', us: '10', display: '43 (EU) / 9 (UK) / 10 (US)' },
  { eu: '44', uk: '10', us: '11', display: '44 (EU) / 10 (UK) / 11 (US)' },
  { eu: '45', uk: '11', us: '12', display: '45 (EU) / 11 (UK) / 12 (US)' },
  { eu: '46', uk: '12', us: '13', display: '46 (EU) / 12 (UK) / 13 (US)' },
  { eu: '47', uk: '13', us: '14', display: '47 (EU) / 13 (UK) / 14 (US)' },
];

// Get appropriate sizes for a category
export function getSizesForCategory(category: string, gender: 'male' | 'female'): string[] | SizeOption[] {
  const lowerCategory = category.toLowerCase();
  
  // Jeans and pants
  if (lowerCategory.includes('jean') || lowerCategory.includes('pant') || lowerCategory.includes('trouser')) {
    return JEANS_SIZES[gender];
  }
  
  // Shoes with country conversions
  if (lowerCategory.includes('shoe')) {
    if (gender === 'female') {
      return SHOE_SIZES.filter(size => parseInt(size.eu!) <= 42);
    } else {
      return SHOE_SIZES.filter(size => parseInt(size.eu!) >= 39);
    }
  }
  
  // Business shirts (collar sizes)
  if (lowerCategory.includes('business shirt') || lowerCategory.includes('dress shirt')) {
    return BUSINESS_SHIRT_SIZES[gender];
  }
  
  // Blazers and suit jackets
  if (lowerCategory.includes('blazer') || lowerCategory.includes('suit') || lowerCategory.includes('jacket')) {
    return BLAZER_SIZES[gender];
  }
  
  // Coats
  if (lowerCategory.includes('coat')) {
    return COAT_SIZES[gender];
  }
  
  // Dresses (female only)
  if (lowerCategory.includes('dress') && gender === 'female') {
    return DRESS_SIZES;
  }
  
  // Underwear
  if (lowerCategory.includes('underwear') || lowerCategory.includes('brief') || lowerCategory.includes('boxer')) {
    return UNDERWEAR_SIZES[gender];
  }
  
  // Default clothing sizes for everything else (T-shirts, pullovers, tops, etc.)
  return CLOTHING_SIZES;
}


