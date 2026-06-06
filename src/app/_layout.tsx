import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { Stack } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';
import * as NavigationBar from 'expo-navigation-bar';

import { ThemeProvider, useTheme } from '@/contexts/ThemeContext';

SplashScreen.preventAutoHideAsync();

function RootContent() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
  });

  const { colors, isDark } = useTheme();

  useEffect(() => {
    if (fontsLoaded) {
      if (Platform.OS === 'android') {
        NavigationBar.setBackgroundColorAsync(colors.surface);
        NavigationBar.setButtonStyleAsync(isDark ? 'light' : 'dark');
      }
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, colors.surface, isDark]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['bottom', 'top']}>
        <StatusBar style={isDark ? "light" : "dark"} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}>
          <Stack.Screen name="(tabs)" />
        </Stack>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

import { SQLiteProvider } from 'expo-sqlite';
import { iniciarBancoDeDados } from '@/database/schema';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <SQLiteProvider databaseName="ifaltei.db" onInit={iniciarBancoDeDados}>
        <RootContent />
      </SQLiteProvider>
    </ThemeProvider>
  );
}
