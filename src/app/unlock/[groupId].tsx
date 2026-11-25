import { useLocalSearchParams, useRouter } from 'expo-router';
import ExpoScreenTime, { isScreenTimeError } from 'expo-screen-time';
import { useState } from 'react';
import { StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';

import { backend } from '@/backend';
import { invalidateHistory, useHistoryQuery } from '@/backend/queries';
import {
  countUnlocks,
  frictionCopy,
  hardPassAvailable,
  intentionIsValid,
  MEDIUM_MIN_INTENTION_CHARS,
  softBreathSeconds,
  UNLOCK_BUDGET_SEC,
} from '@/domain/friction/unlock';
import type { AppGroup } from '@/domain/groups/types';
import { bonusKept } from '@/domain/life/economy';
import { DAY_MS, startOfDay } from '@/domain/time';
import { STATUS } from '@/features/life/copy';
import { useLife } from '@/features/life/useLife';
import { useAppStore } from '@/stores/app-store';
import { AppText, Button, Screen } from '@/ui/components';
import { appear, enter } from '@/ui/motion';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { BreathingOrb } from '@/ui/skia/BreathingOrb';
import { HoldToConfirm } from '@/ui/skia/HoldToConfirm';
import { fieldStyle, space, useTheme } from '@/ui/theme';

type Step = 'pause' | 'confirm' | 'done' | 'failed';

export default function Unlock() {
  const router = useRouter();
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const group = useAppStore((s) => s.groups.find((g) => g.id === groupId));
  // Opened from the shield or a deep link there may be nothing underneath to go back to.
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!group) {
    return (
      <Screen padTop footer={<Button label="Close" onPress={close} />}>
        <AppText variant="title">These apps are no longer blocked.</AppText>
      </Screen>
    );
  }
  return <UnlockFlow group={group} onClose={close} />;
}

function UnlockFlow({ group, onClose }: { group: AppGroup; onClose: () => void }) {
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const [now] = useState(() => Date.now());
  const today = startOfDay(now);
  const { history, ready } = useHistoryQuery(now - 7 * DAY_MS);
  const unlocksToday = countUnlocks(history.unlocks, {
    kind: 'unlock',
    since: today,
    groupId: group.id,
  });
  const passUsed = countUnlocks(history.unlocks, { kind: 'hard-pass', since: now - 7 * DAY_MS });
  const allToday = countUnlocks(history.unlocks, { kind: 'unlock', since: today });
  const { activity } = useLife();
  const keptNow = Math.round(bonusKept(allToday, 0) * 100);
  const keptAfter = Math.round(bonusKept(allToday + 1, 0) * 100);
  // Freeze the pause length once history has loaded so it cannot change mid-breath.
  const [breathSeconds, setBreathSeconds] = useState<number | null>(null);
  if (ready && breathSeconds === null) setBreathSeconds(softBreathSeconds(unlocksToday));
  const [step, setStep] = useState<Step>(group.friction === 'soft' ? 'pause' : 'confirm');
  const [intention, setIntention] = useState('');
  const [error, setError] = useState<string | null>(null);
  const copy = frictionCopy(group.friction);

  const unlock = async (kind: 'unlock' | 'hard-pass') => {
    try {
      await ExpoScreenTime.temporaryUnlock(UNLOCK_BUDGET_SEC);
      await backend().unlocks.insert({
        groupId: group.id,
        mode: group.friction,
        kind,
        intention: intention.trim() || undefined,
        timestamp: Date.now(),
      });
      await invalidateHistory();
      setStep('done');
    } catch (e) {
      setError(
        isScreenTimeError(e) && e.code === 'NO_ACTIVE_BLOCK'
          ? 'Nothing is blocked right now, so there is nothing to unlock.'
          : e instanceof Error
            ? e.message
            : String(e),
      );
      setStep('failed');
    }
  };

  const stage = Math.min(width - space.md * 2, 320);
  const minutesToMidnight = Math.ceil((startOfDay(now) + DAY_MS - now) / 60000);

  return (
    <Screen
      padTop
      footer={
        step === 'done' || step === 'failed' ? (
          <Button label="Done" onPress={onClose} />
        ) : (
          <Button variant="secondary" label="Let him be" onPress={onClose} />
        )
      }
    >
      <Animated.View entering={enter()} style={styles.header}>
        <AppText variant="label" tone="secondary">
          {STATUS[activity]}
        </AppText>
        <AppText variant="title" align="center">
          {step === 'done'
            ? 'Unlocked for 5 minutes of use'
            : step === 'failed'
              ? 'Nothing to unlock'
              : copy.title}
        </AppText>
        <AppText variant="body" tone="muted" align="center">
          {step === 'done'
            ? 'The lock comes back on its own. John will be right here.'
            : step === 'failed'
              ? error
              : copy.subtitle}
        </AppText>
      </Animated.View>

      <View style={styles.stage}>
        {step === 'pause' && breathSeconds !== null ? (
          <Animated.View exiting={FadeOut}>
            <BreathingOrb size={stage} seconds={breathSeconds} onDone={() => setStep('confirm')} />
          </Animated.View>
        ) : null}

        {step === 'confirm' && group.friction === 'soft' ? (
          <Animated.View entering={appear()} style={styles.center}>
            <HoldToConfirm label="Hold to unlock" onConfirm={() => unlock('unlock')} />
          </Animated.View>
        ) : null}

        {step === 'confirm' && group.friction === 'medium' ? (
          <Animated.View entering={appear()} style={styles.medium}>
            <TextInput
              value={intention}
              onChangeText={setIntention}
              placeholder="I need it to…"
              placeholderTextColor={colors.inkMuted}
              multiline
              maxLength={140}
              style={[styles.intention, fieldStyle(colors), { color: colors.ink }]}
            />
            <AppText variant="caption" tone="muted">
              {intentionIsValid(intention)
                ? 'Hold when you are sure'
                : `At least ${MEDIUM_MIN_INTENTION_CHARS} characters`}
            </AppText>
            <AppText variant="caption" tone="secondary" style={styles.tabular}>
              Today&apos;s bonus: {keptNow}% → {keptAfter}% · John&apos;s pay so far stays
            </AppText>
            <View style={styles.holdSlot}>
              <HoldToConfirm
                label="Hold to unlock"
                disabled={!intentionIsValid(intention)}
                onConfirm={() => unlock('unlock')}
              />
            </View>
          </Animated.View>
        ) : null}

        {step === 'confirm' && group.friction === 'hard' ? (
          <Animated.View entering={appear()} style={styles.center}>
            <View style={[styles.sleeper, { backgroundColor: colors.raised }]}>
              <PixelScene scene={activity} size={Math.round(stage * 0.6)} />
            </View>
            <AppText variant="heading" align="center" style={styles.tabular}>
              Unlocks again in {Math.floor(minutesToMidnight / 60)} h {minutesToMidnight % 60} min
            </AppText>
            <AppText variant="caption" tone="muted" align="center">
              Try a short walk, a glass of water, or texting someone instead.
            </AppText>
            {hardPassAvailable(passUsed) ? (
              <HoldToConfirm
                label="Emergency pass"
                durationMs={3000}
                onConfirm={() => unlock('hard-pass')}
              />
            ) : (
              <AppText variant="caption" tone="muted" align="center">
                This week’s emergency pass is used
              </AppText>
            )}
          </Animated.View>
        ) : null}

        {step === 'done' ? (
          <Animated.View
            entering={appear()}
            style={[styles.sleeper, { backgroundColor: colors.raised }]}
          >
            <PixelScene scene={activity} size={Math.round(stage * 0.8)} />
          </Animated.View>
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: space.sm },
  stage: { alignItems: 'center', gap: space.md, marginTop: space.md },
  center: { alignItems: 'center', gap: space.md },
  sleeper: { borderRadius: 24, overflow: 'hidden' },
  tabular: { fontVariant: ['tabular-nums'] },
  medium: { alignSelf: 'stretch', gap: space.sm },
  holdSlot: { alignItems: 'center', marginTop: space.md },
  intention: {
    minHeight: 96,
    fontSize: 17,
    padding: space.md,
    textAlignVertical: 'top',
  },
});
