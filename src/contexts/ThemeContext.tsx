import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { useColorScheme } from 'react-native';

import { LightColors, DarkColors, ThemeColors, LilacColors, BabyBlueColors } from '@/constants/theme';

type ThemeMode = 'light' | 'dark' | 'system' | 'lilac' | 'babyBlue';

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode>('system');

  const isDark =
    mode === 'dark' || (mode === 'system' && systemColorScheme === 'dark');

  const colors = 
    mode === 'lilac' ? LilacColors : 
    mode === 'babyBlue' ? BabyBlueColors : 
    isDark ? DarkColors : LightColors;

  const value = useMemo(
    () => ({
      mode,
      isDark,
      colors,
      setMode,
    }),
    [mode, isDark, colors]
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

/**
 * Hook to create styles that automatically update when the theme changes.
 */
export function useStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  styleCreator: (colors: ThemeColors) => T
): T {
  const { colors } = useTheme();
  return useMemo(() => StyleSheet.create(styleCreator(colors)), [colors, styleCreator]);
}
