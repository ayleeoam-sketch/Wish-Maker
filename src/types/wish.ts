export type WishOccasion = 'christmas' | 'new-year' | 'christmas-new-year';

export type WishThemeId =
  | 'crimson-velvet'
  | 'evergreen-gold'
  | 'midnight-aurora'
  | 'new-year-fireworks'
  | 'snowy-ivory';

export type WishOrnamentId =
  | 'tree'
  | 'santa'
  | 'bells'
  | 'wreath'
  | 'gift'
  | 'stocking'
  | 'fireworks'
  | 'champagne'
  | 'star2027';

export interface ChristmasWish {
  id: string;
  shortId?: string;
  occasion: WishOccasion;
  recipientName: string;
  senderName: string;
  greeting: string;
  message: string;
  theme: WishThemeId;
  ornament: WishOrnamentId;
  createdAt: string;
}

export interface WishThemeConfig {
  id: WishThemeId;
  name: string;
  subtitle: string;
  imagePath?: string;
  surfaceClass: string;
  textClass: string;
  mutedTextClass: string;
  accentTextClass: string;
  borderClass: string;
  swatchColors: [string, string, string];
  isLight: boolean;
}
