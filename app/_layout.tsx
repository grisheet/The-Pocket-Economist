import { useEffect, useState } from 'react';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getProfile } from '../lib/storage';
import { Colors } from '../constants/theme';
import { ThemeProvider, useTheme } from '../lib/theme-context';

export default function RootLayout() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasOnboarded, setHasOnboarded] = useState(false);

  useEffect(() => {
    async function checkOnboarding() {
      try {
        const profile = await getProfile();
        setHasOnboarded(!!(profile?.hasCompletedOnboarding));
      } catch {
        setHasOnboarded(false);
      } finally {
        setIsLoading(false);
      }
    }
    checkOnboarding();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      if (hasOnboarded) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)');
      }
    }
  }, [isLoading, hasOnboarded]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background }}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <ThemeProvider>
      <SafeAreaProvider>
        <RootContent hasOnboarded={hasOnboarded} />
      </SafeAreaProvider>
    </ThemeProvider>
  );
}

function RootContent({ hasOnboarded }: { hasOnboarded: boolean }) {
  const { colors, isDark } = useTheme();
  return (
    <>
      <StatusBar style="light" backgroundColor={colors.statusBar} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}
