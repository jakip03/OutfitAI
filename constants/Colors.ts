/**
 * OutfitAI Design System Colors
 * Aesthetic: Clean, editorial, fashion-forward — Vogue meets Pinterest
 * Palette: Off-white/cream background, deep charcoal text, dusty rose accent
 */

const palette = {
  // Core
  cream: '#FAF7F2',
  creamDark: '#F0EBE3',
  charcoal: '#2C2C2E',
  charcoalLight: '#48484A',
  charcoalMuted: '#8E8E93',

  // Accent — Dusty Rose
  dustyRose: '#C4918A',
  dustyRoseLight: '#E8C5C0',
  dustyRoseDark: '#A6706A',
  dustyRoseMuted: '#F2DDD9',

  // Sage (secondary accent)
  sage: '#9CAF97',
  sageLight: '#C5D5C1',
  sageDark: '#7A9275',

  // Neutrals
  white: '#FFFFFF',
  offWhite: '#FEFCF9',
  lightGray: '#E5E0D8',
  mediumGray: '#B8B3AA',
  darkGray: '#636366',

  // Semantic
  success: '#7A9275',
  warning: '#D4A853',
  error: '#C75C5C',
  info: '#6B8EC2',

  // Overlay
  overlay: 'rgba(44, 44, 46, 0.5)',
  overlayLight: 'rgba(44, 44, 46, 0.15)',
};

export const Colors = {
  light: {
    background: palette.cream,
    surface: palette.white,
    surfaceElevated: palette.offWhite,
    text: palette.charcoal,
    textSecondary: palette.charcoalLight,
    textMuted: palette.charcoalMuted,
    accent: palette.dustyRose,
    accentLight: palette.dustyRoseLight,
    accentDark: palette.dustyRoseDark,
    accentMuted: palette.dustyRoseMuted,
    secondary: palette.sage,
    secondaryLight: palette.sageLight,
    border: palette.lightGray,
    borderLight: palette.creamDark,
    tabBar: palette.white,
    tabBarBorder: palette.lightGray,
    tabBarActive: palette.dustyRose,
    tabBarInactive: palette.charcoalMuted,
    card: palette.white,
    cardBorder: palette.creamDark,
    icon: palette.charcoalLight,
    success: palette.success,
    warning: palette.warning,
    error: palette.error,
    info: palette.info,
    overlay: palette.overlay,
    overlayLight: palette.overlayLight,
  },
  dark: {
    background: '#1C1C1E',
    surface: '#2C2C2E',
    surfaceElevated: '#3A3A3C',
    text: '#F5F5F7',
    textSecondary: '#D1D1D6',
    textMuted: '#8E8E93',
    accent: palette.dustyRose,
    accentLight: palette.dustyRoseLight,
    accentDark: palette.dustyRoseDark,
    accentMuted: 'rgba(196, 145, 138, 0.2)',
    secondary: palette.sage,
    secondaryLight: palette.sageLight,
    border: '#3A3A3C',
    borderLight: '#2C2C2E',
    tabBar: '#1C1C1E',
    tabBarBorder: '#2C2C2E',
    tabBarActive: palette.dustyRose,
    tabBarInactive: '#8E8E93',
    card: '#2C2C2E',
    cardBorder: '#3A3A3C',
    icon: '#D1D1D6',
    success: palette.success,
    warning: palette.warning,
    error: palette.error,
    info: palette.info,
    overlay: 'rgba(0, 0, 0, 0.6)',
    overlayLight: 'rgba(0, 0, 0, 0.3)',
  },
};

export const Fonts = {
  displaySerif: 'PlayfairDisplay',
  displaySerifBold: 'PlayfairDisplay-Bold',
  displaySerifItalic: 'PlayfairDisplay-Italic',
  body: 'Inter',
  bodyMedium: 'Inter-Medium',
  bodySemiBold: 'Inter-SemiBold',
  bodyBold: 'Inter-Bold',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};

export default Colors;
