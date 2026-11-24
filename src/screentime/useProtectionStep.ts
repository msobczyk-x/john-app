import { useFocusEffect } from 'expo-router';
import ExpoScreenTime, { useScreenTimePermissions } from 'expo-screen-time';
import { useCallback, useMemo } from 'react';
import { Linking, Platform } from 'react-native';

import { FEATURES } from './permissions';

/**
 * The optional Android accessibility detector (`android.accessibilityEngine`).
 * `step` is undefined on iOS and in builds without the engine, so callers can
 * simply render nothing. The status is re-read whenever the screen regains
 * focus, because the user flips the switch in system Settings.
 */
export function useProtectionStep() {
  const options = useMemo(() => ({ features: FEATURES }), []);
  const [status, , refresh] = useScreenTimePermissions(options);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const step =
    Platform.OS === 'android' ? status?.steps.find((s) => s.id === 'accessibility') : undefined;

  /** Sends the user to Settings › Accessibility; resolves when they come back. */
  const enable = useCallback(async () => {
    await ExpoScreenTime.requestScreenTimePermissionsAsync({ ...options, step: 'accessibility' });
    await refresh();
  }, [options, refresh]);

  /** Turning it off happens in the same Settings screen. */
  const openSettings = useCallback(
    () => Linking.sendIntent('android.settings.ACCESSIBILITY_SETTINGS'),
    [],
  );

  return { step, enable, openSettings };
}
