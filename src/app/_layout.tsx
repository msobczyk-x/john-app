import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { queryClient } from '@/backend/queries';
import { useLaunchReady } from '@/features/launch/useLaunchReady';
import { useNativeSync } from '@/screentime/useNativeSync';
import { useAppStore } from '@/stores/app-store';
import { useTheme } from '@/ui/theme';

// Keep the splash up until John's stored life has loaded (see useLaunchReady).
SplashScreen.preventAutoHideAsync();

const SPLASH_ICON = require('../../assets/images/splash-icon.png');

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

function App() {
  const onboardingDone = useAppStore((s) => s.onboardingDone);
  const { colors } = useTheme();
  useNativeSync(onboardingDone);
  const ready = useLaunchReady();
  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  if (!ready) {
    // Looks like the native splash, which Expo Router may already have hidden.
    return (
      <View style={[styles.launch, { backgroundColor: colors.surface }]}>
        <Image source={SPLASH_ICON} style={styles.icon} accessibilityIgnoresInvertColors />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.surface }}>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.accent,
          headerTitleStyle: { color: colors.ink },
          headerStyle: { backgroundColor: colors.surface },
        }}
      >
        <Stack.Protected guard={!onboardingDone}>
          <Stack.Screen name="(onboarding)" />
        </Stack.Protected>
        <Stack.Protected guard={onboardingDone}>
          <Stack.Screen name="(tabs)" options={{ title: 'Home' }} />
          <Stack.Screen
            name="group/[id]"
            options={{ presentation: 'modal', headerShown: true, title: 'Distracting apps' }}
          />
          <Stack.Screen
            name="block/[id]"
            options={{ presentation: 'modal', headerShown: true, title: 'Block' }}
          />
          <Stack.Screen
            name="unlock/[groupId]"
            options={{ presentation: 'fullScreenModal', animation: 'fade_from_bottom' }}
          />
          <Stack.Screen name="protection" options={{ presentation: 'modal' }} />
          <Stack.Screen
            name="pay"
            options={{
              presentation: 'formSheet',
              sheetAllowedDetents: 'fitToContents',
              sheetGrabberVisible: true,
              contentStyle: { backgroundColor: colors.card },
            }}
          />
          <Stack.Screen
            name="diary"
            options={{ presentation: 'modal', headerShown: true, title: "John's diary" }}
          />
          <Stack.Screen
            name="album"
            options={{ presentation: 'modal', headerShown: true, title: "John's album" }}
          />
          <Stack.Screen
            name="reflection"
            options={{ presentation: 'fullScreenModal', animation: 'fade' }}
          />
        </Stack.Protected>
        {/* Phase 0 spikes: debug builds only. */}
        <Stack.Protected guard={__DEV__ && onboardingDone}>
          <Stack.Screen
            name="spike/screen-time"
            options={{ headerShown: true, title: 'Screen Time spike' }}
          />
        </Stack.Protected>
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  launch: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  icon: { width: 128, height: 128 },
});
