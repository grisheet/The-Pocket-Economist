import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Color Definitions ────────────────────────────────────────────────────────

export const LightColors = {
  primary: '#1B2A4A',
  primaryLight: '#2A3F6B',
  accent: '#2D9F6F',
  accentLight: '#3DBF8F',
  accentDark: '#1E7A52',
  negative: '#D14B4B',
  negativeLight: '#FDEAEA',
  warning: '#E6A817',
  warningLight: '#FFF8E1',

  background: '#F5F5F0',
  surface: '#FFFFFF',
  surfaceAlt: '#F9F8F5',
  border: '#E5E3DC',
  borderLight: '#F0EFEB',

  text: '#1A1A2E',
  textSecondary: '#6B7280',
  textTertiary: '#9CA3AF',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: '#B0BEC5',

  impactHigh: '#D14B4B',
  impactMedium: '#E6A817',
  impactLow: '#2D9F6F',

  // Semantic
  cardShadow: 'rgba(0,0,0,0.06)',
  overlay: 'rgba(0,0,0,0.5)',
  statusBar: '#1B2A4A',
};

export const DarkColors = {
  primary: '#0F1A2E',
  primaryLight: '#1B2A4A',
  accent: '#3DBF8F',
  accentLight: '#4DD9A3',
  accentDark: '#2D9F6F',
  negative: '#EF6B6B',
  negativeLight: '#3D1F1F',
  warning: '#F0C040',
  warningLight: '#3D3018',

  background: '#0E0E12',
  surface: '#1A1A22',
  surfaceAlt: '#22222C',
  border: '#2E2E38',
  borderLight: '#252530',

  text: '#E8E8EC',
  textSecondary: '#9CA3AF',
  textTertiary: '#6B7280',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: '#B0BEC5',

  impactHigh: '#EF6B6B',
  impactMedium: '#F0C040',
  impactLow: '#3DBF8F',

  // Semantic
  cardShadow: 'rgba(0,0,0,0.3)',
  overlay: 'rgba(0,0,0,0.7)',
  statusBar: '#0E0E12',
};

export type ThemeColors = typeof LightColors;
export type ThemeMode = 'light' | 'dark' | 'system';

// ─── Context ──────────────────────────────────────────────────────────────────

interface ThemeContextType {
  colors: ThemeColors;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  colors: LightColors,
  mode: 'system',
  isDark: false,
  setMode: () => {},
});

const STORAGE_KEY = '@pocket_economist_theme';

// ─── Provider ─────────────────────────────────────────────────────────────────

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [loaded, setLoaded] = useState(false);

  // Load saved preference
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (saved === 'light' || saved === 'dark' || saved === 'system') {
        setModeState(saved);
      }
      setLoaded(true);
    });
  }, []);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    AsyncStorage.setItem(STORAGE_KEY, newMode);
  };

  const isDark = useMemo(() => {
    if (mode === 'system') return systemScheme === 'dark';
    return mode === 'dark';
  }, [mode, systemScheme]);

  const colors = isDark ? DarkColors : LightColors;

  const value = useMemo(() => ({ colors, mode, isDark, setMode }), [colors, mode, isDark]);

  if (!loaded) return null; // Don't render until preference is loaded

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useTheme() {
  return useContext(ThemeContext);
}
