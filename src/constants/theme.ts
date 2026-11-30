// CampusStore design tokens — one place for colours, fonts and spacing
// so every screen and component looks like part of the same app.

export const Colors = {
  // Brand
  primary: '#0C7A43', // fresh campus green — header, ADD buttons, active tab
  primaryDark: '#086236', // darker green — chips sitting on the green header
  primarySoft: '#E5F3EB', // light green tint — pills, icon circles
  accent: '#FFC83D', // warm yellow — logo badge and small highlights
  accentSoft: '#FFF4D6',
  danger: '#E5484D', // "not found" state
  dangerSoft: '#FDECEC',

  // Surfaces
  paper: '#F7F3EC', // warm background
  card: '#FFFFFF',
  border: '#ECE6DB',

  // Text
  text: '#1D1D1F',
  muted: '#6B6F76',
  onPrimary: '#FFFFFF',
  onPrimaryMuted: '#CBE7D7',
};

export const Fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
};

export const Radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
};
