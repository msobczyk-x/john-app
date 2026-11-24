import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerLargeTitle: false }}>
        <Stack.Screen name="index" options={{ title: 'Phase 0 spikes' }} />
        <Stack.Screen name="spike/companion" options={{ title: 'Companion' }} />
        <Stack.Screen name="spike/screen-time" options={{ title: 'Screen Time' }} />
      </Stack>
    </GestureHandlerRootView>
  );
}
