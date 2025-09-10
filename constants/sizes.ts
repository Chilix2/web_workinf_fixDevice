export type Size = {
  id: string;
  label: string;
  measurements?: {
    chest?: number;
    waist?: number;
    hip?: number;
    inseam?: number;
  };
};

export const menSizes: Size[] = [
  { id: 'xs', label: 'XS' },
  { id: 's', label: 'S' },
  { id: 'm', label: 'M' },
  { id: 'l', label: 'L' },
  { id: 'xl', label: 'XL' },
  { id: 'xxl', label: '2XL' },
];

export const womenSizes: Size[] = [
  { id: 'xxs', label: 'XXS' },
  { id: 'xs', label: 'XS' },
  { id: 's', label: 'S' },
  { id: 'm', label: 'M' },
  { id: 'l', label: 'L' },
  { id: 'xl', label: 'XL' },
];

export const regions = [
  { id: 'us', label: 'United States' },
  { id: 'eu', label: 'Europe' },
  { id: 'uk', label: 'United Kingdom' },
  { id: 'asia', label: 'Asia' },
  { id: 'global', label: 'Global' },
];

export const styles = [
  { id: 'casual', label: 'Casual' },
  { id: 'streetwear', label: 'Streetwear' },
  { id: 'formal', label: 'Formal' },
  { id: 'athleisure', label: 'Athleisure' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'minimalist', label: 'Minimalist' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'avantgarde', label: 'Avant-garde' },
];