import { Appearance, Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { reloadAppAsync } from 'expo';

// Soft teal on warm off-white — must mirror apps/desktop tokens.
// Web defines these as HSL CSS vars; we materialize the same values here:
//   --primary:    173 80% 40%  → #14A897
//   --background: 36  33% 97%  → #F7F5F0
//   --accent:     173 60% 92%  → #D4F1ED
//   --accent-fg:  173 80% 24%  → #0C5D57
//   --muted:      210 20% 96%  → #F0F2F5
//   --border:     210 16% 90%  → #E1E5EA
//   --foreground: 200 25% 12%  → #172026
export const lightColors = {
  background: '#F7F5F0',
  foreground: '#172026',
  card: '#FFFFFF',
  cardForeground: '#172026',
  muted: '#F0F2F5',
  soft: '#F4F6F8',
  mutedForeground: '#647585',
  border: '#E1E5EA',
  primary: '#14A897',
  primaryForeground: '#FFFFFF',
  /** Teal for text and icons that need more weight than primary. */
  primaryStrong: '#0C5D57',
  /** The deep green behind page titles, the welcome screen and active chips (white on top). */
  header: '#0C5D57',
  accent: '#D4F1ED',
  accentForeground: '#0C5D57',
  destructive: '#E14545',
  destructiveForeground: '#FFFFFF',
  destructiveSoft: '#FDECEC',
  info: '#2F6FED',
  infoSoft: '#EBF2FF',
  success: '#0E9F6E',
  successSoft: '#E7FAF2',
  purple: '#7C3AED',
  purpleSoft: '#F4EEFF',
  warning: '#F59E0B',
  warningSoft: '#FFF4DA',
  dark: '#10272D',
  darkSoft: '#18363F',
  overlay: 'rgba(16, 39, 45, 0.08)',
  /** Translucent bars over content: tab bar, sticky footers. */
  chrome: 'rgba(250,251,251,0.97)',
};

// Night: teal-tinted near-black, so the brand still reads. Text on cards keeps ≥4.5:1; teal and
// red stay the same hues (white on them unchanged); soft tints become dark washes of their colour.
const darkColors: typeof lightColors = {
  background: '#0D1416',
  foreground: '#E6EDEE',
  card: '#172124',
  cardForeground: '#E6EDEE',
  muted: '#212D30',
  soft: '#1B2629',
  mutedForeground: '#97A7AE',
  border: '#28363A',
  primary: '#14A897',
  primaryForeground: '#FFFFFF',
  primaryStrong: '#62D2C2',
  header: '#0E3D39',
  accent: '#16383A',
  accentForeground: '#7FDCCF',
  destructive: '#E5534B',
  destructiveForeground: '#FFFFFF',
  destructiveSoft: '#3A1D1F',
  info: '#5B8DF2',
  infoSoft: '#17233A',
  success: '#22B07D',
  successSoft: '#122B22',
  purple: '#A07BFF',
  purpleSoft: '#251C3A',
  warning: '#F5A524',
  warningSoft: '#33280F',
  dark: '#081417',
  darkSoft: '#122A31',
  overlay: 'rgba(255, 255, 255, 0.06)',
  chrome: 'rgba(20,29,32,0.97)',
};

// Light unless the user picks dark (Profile → Settings → Appearance). Read synchronously at launch,
// like the language: styles are built from it at module load.
export type ThemeMode = 'light' | 'dark';
const THEME_KEY = 'theme';
const readTheme = () => {
  try {
    return Platform.OS === 'web' ? window.localStorage.getItem(THEME_KEY) : SecureStore.getItem(THEME_KEY);
  } catch {
    return null;
  }
};
export const themeMode: ThemeMode = readTheme() === 'dark' ? 'dark' : 'light';
// The app's own choice wins over the phone's: status bar, keyboard, alerts and switches follow it too.
Appearance.setColorScheme?.(themeMode);

export const colors = themeMode === 'dark' ? darkColors : lightColors;

/** Saves the choice and reloads, so every screen is rebuilt in the new colours (as Language does). */
export async function setTheme(next: ThemeMode) {
  if (next === themeMode) return;
  if (Platform.OS === 'web') window.localStorage.setItem(THEME_KEY, next);
  else await SecureStore.setItemAsync(THEME_KEY, next);
  await reloadAppAsync('Theme changed');
}

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  full: 9999,
};

export const shadows = {
  card: {
    shadowColor: '#10272D',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 4,
  },
  floating: {
    shadowColor: '#10272D',
    shadowOpacity: 0.14,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
  },
};
