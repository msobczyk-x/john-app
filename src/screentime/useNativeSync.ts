import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import { interactionsSince, markInteractionHandled } from '@/data/events';
import { pendingUnlockRequest, UNLOCK_REQUEST_MAX_AGE_MS } from '@/domain/friction/requests';
import { baselineDaysLeft } from '@/domain/usage/usage';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';

import { importNativeEvents, syncMonitoring } from './sync';

/**
 * Keeps native monitoring in step with the user's groups and, whenever the app
 * comes forward, imports what the extensions recorded and routes a pending
 * "unlock" press from the shield to the friction flow.
 */
export function useNativeSync(enabled: boolean) {
  const router = useRouter();
  const groups = useAppStore((s) => s.groups);
  const baselineStartedAt = useAppStore((s) => s.baselineStartedAt);
  const companionName = useAppStore((s) => s.companionName);
  const lastSignature = useRef('');

  const sync = useCallback(async () => {
    const baseline = baselineDaysLeft(baselineStartedAt, Date.now()) > 0;
    const signature = JSON.stringify({ groups, baseline, companionName });
    if (signature === lastSignature.current) return;
    const result = await syncMonitoring(groups, { baseline, companionName });
    if (result.ok) {
      lastSignature.current = signature;
      useRuntimeStore.getState().setSyncError(null);
    } else {
      useRuntimeStore
        .getState()
        .setSyncError(
          'error' in result ? result.error : result.validation.map((v) => v.code).join(', '),
        );
    }
  }, [groups, baselineStartedAt, companionName]);

  const importAndRoute = useCallback(async () => {
    try {
      await importNativeEvents();
    } catch (error) {
      console.warn('Native event import failed', error);
    }
    useRuntimeStore.getState().bumpEvents();
    const now = Date.now();
    const request = pendingUnlockRequest(interactionsSince(now - UNLOCK_REQUEST_MAX_AGE_MS), now);
    if (request) {
      markInteractionHandled(request.pressId);
      router.push({ pathname: '/unlock/[groupId]', params: { groupId: request.groupId } });
    }
  }, [router]);

  useEffect(() => {
    if (!enabled) return;
    sync();
  }, [enabled, sync]);

  useEffect(() => {
    if (!enabled) return;
    importAndRoute();
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      lastSignature.current = '';
      sync();
      importAndRoute();
    });
    return () => sub.remove();
  }, [enabled, importAndRoute, sync]);
}
