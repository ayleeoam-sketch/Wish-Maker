import {
  WishOccasion,
  WishOrnamentId,
  WishThemeConfig,
} from '../types/wish';

export const HERO_WONDERLAND_IMAGE =
  '/src/assets/images/hero_christmas_wonderland_1797508657282.jpg';

export const SANTA_SLEIGH_IMAGE =
  '/src/assets/images/santa_sleigh_moonlight_1797508659192.jpg';

export const NEW_YEAR_FIREWORKS_IMAGE =
  '/src/assets/images/wish_card_new_year_fireworks_1797509412280.jpg';

export const OCCASION_OPTIONS: {
  id: WishOccasion;
  label: string;
  badgeText: string;
  defaultGreeting: string;
}[] = [
  {
    id: 'christmas',
    label: 'Christmas 2026',
    badgeText: 'Christmas 2026',
    defaultGreeting: 'Merry Christmas 2026',
  },
  {
    id: 'new-year',
    label: 'New Year 2027',
    badgeText: 'Happy New Year 2027',
    defaultGreeting: 'Happy New Year 2027',
  },
  {
    id: 'christmas-new-year',
    label: 'Christmas & New Year',
    badgeText: 'Christmas 2026 & New Year 2027',
    defaultGreeting: 'Merry Christmas & Happy New Year 2027',
  },
];

export const WISH_THEMES: WishThemeConfig[] = [
  {
    id: 'crimson-velvet',
    name: 'Crimson Velvet & Candlelight',
    subtitle: 'Rich burgundy, antique gold holly & warm glow',
    imagePath: '/src/assets/images/wish_card_crimson_ornate_1797508658887.jpg',
    surfaceClass: 'bg-[#2a080d] text-[#faf7f2]',
    textClass: 'text-[#faf7f2]',
    mutedTextClass: 'text-[#f3d9b1]',
    accentTextClass: 'text-[#f5c451]',
    borderClass: 'border-[#d4af37]/40',
    swatchColors: ['#7f1d1d', '#d4af37', '#14532d'],
    isLight: false,
  },
  {
    id: 'new-year-fireworks',
    name: '2027 Golden Fireworks',
    subtitle: 'Midnight champagne sky & celebratory bursts',
    imagePath: NEW_YEAR_FIREWORKS_IMAGE,
    surfaceClass: 'bg-[#081226] text-[#faf7f2]',
    textClass: 'text-[#faf7f2]',
    mutedTextClass: 'text-[#fef3c7]',
    accentTextClass: 'text-[#fde047]',
    borderClass: 'border-[#fde047]/45',
    swatchColors: ['#091936', '#fde047', '#10b981'],
    isLight: false,
  },
  {
    id: 'evergreen-gold',
    name: 'Evergreen & Antique Gold',
    subtitle: 'Nordmann fir boughs, frosted cones & gold baubles',
    imagePath: '/src/assets/images/wish_card_evergreen_gold_1797508658546.jpg',
    surfaceClass: 'bg-[#09241b] text-[#faf7f2]',
    textClass: 'text-[#faf7f2]',
    mutedTextClass: 'text-[#d1e7dd]',
    accentTextClass: 'text-[#f5c451]',
    borderClass: 'border-[#f5c451]/35',
    swatchColors: ['#0e3b2c', '#f5c451', '#faf7f2'],
    isLight: false,
  },
  {
    id: 'midnight-aurora',
    name: 'Midnight Aurora Eve',
    subtitle: 'Starlit winter sky, emerald aurora & silver frost',
    imagePath: '/src/assets/images/wish_card_midnight_aurora_1797508659654.jpg',
    surfaceClass: 'bg-[#081529] text-[#faf7f2]',
    textClass: 'text-[#faf7f2]',
    mutedTextClass: 'text-[#cbd5e1]',
    accentTextClass: 'text-[#fcd34d]',
    borderClass: 'border-[#93c5fd]/35',
    swatchColors: ['#0f294a', '#34d399', '#fcd34d'],
    isLight: false,
  },
  {
    id: 'snowy-ivory',
    name: 'Snowy Ivory Parchment',
    subtitle: 'Classic heirloom cream stationery & crimson seal',
    surfaceClass: 'bg-[#fbf7ef] text-[#1f1612]',
    textClass: 'text-[#1f1612]',
    mutedTextClass: 'text-[#5c483d]',
    accentTextClass: 'text-[#991b1b]',
    borderClass: 'border-[#b91c1c]/25',
    swatchColors: ['#fbf7ef', '#991b1b', '#b45309'],
    isLight: true,
  },
];

export const GREETING_OPTIONS: string[] = [
  'Merry Christmas 2026',
  'Happy New Year 2027',
  'Merry Christmas & Happy New Year 2027',
  'Season’s Greetings & Bright 2027',
  'Cheers to Peace, Joy & New Beginnings',
  'Warmest Holiday & New Year Wishes',
];

export const MESSAGE_STARTERS: {
  label: string;
  occasion: WishOccasion;
  text: string;
}[] = [
  {
    label: 'Christmas Warmth',
    occasion: 'christmas',
    text: 'May the wonder of Christmas 2026 fill your home with laughter, quiet moments of peace, and the warmth of everyone you hold dear. Wishing you joy today and bright blessings ahead.',
  },
  {
    label: 'Happy New Year 2027',
    occasion: 'new-year',
    text: 'Happy New Year 2027! May this fresh chapter bring bold breakthroughs, radiant health, abundant peace, and moments that make every month unforgettable.',
  },
  {
    label: 'Christmas & New Year',
    occasion: 'christmas-new-year',
    text: 'Wishing you a magical Christmas 2026 and a prosperous, joyful New Year 2027! Thank you for making this year brighter—may the season ahead overflow with love, laughter, and new triumphs.',
  },
  {
    label: 'For Family & Friends',
    occasion: 'christmas-new-year',
    text: 'No matter how far apart we celebrate, you are always close in heart. Cheers to cherished Christmas memories and an extraordinary 2027 filled with grace and happiness!',
  },
];

export const ORNAMENT_OPTIONS: { id: WishOrnamentId; label: string }[] = [
  { id: 'tree', label: 'Christmas Tree' },
  { id: 'fireworks', label: '2027 Fireworks' },
  { id: 'champagne', label: 'New Year Toast' },
  { id: 'star2027', label: '2027 Star Crest' },
  { id: 'santa', label: 'Santa Claus' },
  { id: 'bells', label: 'Holiday Bells' },
  { id: 'stocking', label: 'Stocking' },
  { id: 'wreath', label: 'Festive Wreath' },
  { id: 'gift', label: 'Wrapped Gift' },
];

export function getThemeConfig(themeId: string): WishThemeConfig {
  return WISH_THEMES.find((t) => t.id === themeId) ?? WISH_THEMES[0];
}

export function getOccasionLabel(occasion: WishOccasion): string {
  return (
    OCCASION_OPTIONS.find((o) => o.id === occasion)?.badgeText ??
    'Christmas 2026'
  );
}
