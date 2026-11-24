import { useRouter } from 'expo-router';
import { type ReactNode, useRef, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { weeklyReflection } from '@/domain/gamification/reflection';
import { useProgress } from '@/features/progress/useProgress';
import { useAppStore } from '@/stores/app-store';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Button, CountUp } from '@/ui/components';
import { Companion } from '@/ui/skia/companion';
import { StoryBackground } from '@/ui/skia/StoryBackground';
import { radius, space } from '@/ui/theme';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const PALETTES: [string, string, string, string][] = [
  ['#2B2A5E', '#5E5CE6', '#C86BFA', '#4FC3F7'],
  ['#123B2E', '#34C77B', '#7FE0B0', '#5E5CE6'],
  ['#3B1630', '#FF5C7A', '#C86BFA', '#FFB23F'],
  ['#3A2A10', '#FFB23F', '#FF8A3D', '#FF5C7A'],
  ['#1E1D4A', '#5E5CE6', '#34C77B', '#FFB23F'],
];

export default function Reflection() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroller = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const name = useAppStore((s) => s.companionName);
  const now = useRuntimeStore((s) => s.now);
  const progress = useProgress();
  const r = weeklyReflection(progress.summaries, progress.baseline, now);
  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!r) {
    return (
      <View style={[styles.empty, { paddingTop: insets.top + space.xl }]}>
        <AppText variant="title" align="center">
          Nothing to reflect on yet
        </AppText>
        <Button label="Close" onPress={close} />
      </View>
    );
  }

  const weekLabel = r.partial ? 'This week so far' : 'Last week';
  const cards: ReactNode[] = [
    <Card key="time" active={index === 0}>
      <AppText variant="caption" tone="inverse" style={styles.kicker}>
        {weekLabel.toUpperCase()}
      </AppText>
      <AppText variant="title" tone="inverse">
        On a typical day you spent
      </AppText>
      <CountUp
        value={r.avgPerDay}
        playKey={index === 0}
        suffix=" min"
        variant="display"
        tone="inverse"
        style={styles.big}
      />
      <AppText variant="heading" tone="inverse">
        {r.vsBaselinePct === null
          ? 'in the apps you limit.'
          : r.vsBaselinePct <= 0
            ? `${Math.abs(r.vsBaselinePct)}% less than before you started.`
            : `${r.vsBaselinePct}% more than your baseline. Fresh week, fresh start.`}
      </AppText>
    </Card>,
    <Card key="good" active={index === 1}>
      <AppText variant="caption" tone="inverse" style={styles.kicker}>
        GOOD DAYS
      </AppText>
      <View style={styles.dots}>
        {Array.from({ length: 7 }, (_, i) => (
          <Animated.View
            key={`${i}-${index === 1}`}
            entering={ZoomIn.delay(150 + i * 90)
              .springify()
              .damping(10)}
            style={[
              styles.dot,
              { backgroundColor: i < r.goodDays ? '#7FE0B0' : 'rgba(255,255,255,0.2)' },
            ]}
          />
        ))}
      </View>
      <AppText variant="title" tone="inverse">
        {r.goodDays === 0
          ? 'No full days under your limits yet. That is what next week is for.'
          : `${r.goodDays} day${r.goodDays === 1 ? '' : 's'} with every limit kept.`}
      </AppText>
    </Card>,
    <Card key="urges" active={index === 2}>
      <AppText variant="caption" tone="inverse" style={styles.kicker}>
        URGES RESISTED
      </AppText>
      <CountUp
        value={r.urgesResisted}
        playKey={index === 2}
        variant="display"
        tone="inverse"
        style={styles.big}
      />
      <AppText variant="title" tone="inverse">
        {r.urgesResisted === 0
          ? 'Every "I’ll skip it" on the block screen counts here.'
          : 'times you hit the wall and walked away.'}
      </AppText>
      <AppText variant="body" tone="inverse" style={styles.soft}>
        {r.unlocks === 0
          ? 'And zero unlocks. Impressive.'
          : `${r.unlocks} mindful unlock${r.unlocks === 1 ? '' : 's'}.`}
      </AppText>
    </Card>,
    <Card key="best" active={index === 3}>
      <AppText variant="caption" tone="inverse" style={styles.kicker}>
        YOUR BEST DAY
      </AppText>
      {r.bestDay ? (
        <>
          <AppText variant="display" tone="inverse" style={styles.big}>
            {WEEKDAYS[new Date(r.bestDay.start).getDay()]}
          </AppText>
          <AppText variant="title" tone="inverse">
            Only {r.bestDay.minutes} minutes in your limited apps.
          </AppText>
        </>
      ) : (
        <AppText variant="title" tone="inverse">
          Your best day will show up here once your baseline week is over.
        </AppText>
      )}
    </Card>,
    <Card key="end" active={index === 4}>
      <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.companion}>
        <Companion
          size={Math.min(width - space.xl * 2, 260)}
          mood="happy"
          health={progress.health}
          stage={progress.stage}
          accessories={progress.accessories}
          plants={progress.plants}
        />
      </Animated.View>
      <AppText variant="title" tone="inverse" align="center">
        {r.challenge.done
          ? `Challenge complete: ${r.challenge.def.title}! ${name} is proud of you.`
          : `${name} believes in next week.`}
      </AppText>
      <Button label="Done" onPress={close} />
    </Card>,
  ];

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(cards.length - 1, i));
    scroller.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };

  return (
    <View style={styles.root}>
      <StoryBackground colors={PALETTES[index % PALETTES.length]} />
      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
      >
        {cards.map((card, i) => (
          <Pressable
            key={i}
            accessibilityRole="button"
            accessibilityLabel={i < cards.length - 1 ? 'Next' : undefined}
            onPress={(e) => goTo(e.nativeEvent.locationX < width / 3 ? i - 1 : i + 1)}
            style={{ width, paddingTop: insets.top + 56, paddingBottom: insets.bottom + space.lg }}
          >
            {card}
          </Pressable>
        ))}
      </ScrollView>
      <View style={[styles.segments, { top: insets.top + space.sm }]} pointerEvents="none">
        {cards.map((_, i) => (
          <View
            key={i}
            style={[
              styles.segment,
              { backgroundColor: i <= index ? '#FFFFFF' : 'rgba(255,255,255,0.3)' },
            ]}
          />
        ))}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close"
        onPress={close}
        hitSlop={12}
        style={[styles.close, { top: insets.top + space.lg }]}
      >
        <AppText variant="title" tone="inverse">
          ×
        </AppText>
      </Pressable>
    </View>
  );
}

/** Re-runs its entrance whenever it becomes the visible card. */
function Card({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <Animated.View
      key={String(active)}
      entering={active ? FadeInDown.springify().damping(16) : undefined}
      style={styles.card}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1E1D4A' },
  empty: { flex: 1, padding: space.lg, gap: space.lg },
  card: { flex: 1, paddingHorizontal: space.lg, justifyContent: 'center', gap: space.md },
  kicker: { letterSpacing: 1.2, opacity: 0.8 },
  big: { fontSize: 64, lineHeight: 72 },
  soft: { opacity: 0.85 },
  dots: { flexDirection: 'row', gap: 10, marginVertical: space.md },
  dot: { width: 34, height: 34, borderRadius: 17 },
  companion: { alignSelf: 'center', borderRadius: radius.lg, overflow: 'hidden' },
  segments: { position: 'absolute', left: space.md, right: space.md, flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 3, borderRadius: 2 },
  close: { position: 'absolute', right: space.md },
});
