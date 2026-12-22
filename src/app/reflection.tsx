import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { type ReactNode, useRef, useState } from 'react';
import {
  type GestureResponderEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { weekRecap, weeklyReflection } from '@/domain/gamification/reflection';
import { currentWish } from '@/domain/life/story/wishes';
import { formatCoins, formatMinutes, masteryCopy, promotionCopy } from '@/features/life/copy';
import { GoalCheckIn } from '@/features/life/GoalCheckIn';
import { useLife } from '@/features/life/useLife';
import { useProgress } from '@/features/progress/useProgress';
import { useRuntimeStore } from '@/stores/runtime-store';
import { AppText, Button, CountUp, Icon } from '@/ui/components';
import { icons } from '@/ui/icons';
import { appear, enter } from '@/ui/motion';
import { PixelScene } from '@/ui/pixel/PixelScene';
import { StoryBackground } from '@/ui/skia/StoryBackground';
import { radius, space } from '@/ui/theme';

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** "Monday" for a story day (YYYY-MM-DD). */
const weekdayOf = (day: string) => WEEKDAYS[new Date(`${day}T12:00:00`).getDay()];
// One deep tone per card, each a single warm hue: moss, soil, fern, clay, moss.
const PALETTES: [string, string][] = [
  ['#24311F', '#161C13'],
  ['#30261B', '#1C1711'],
  ['#1F2B28', '#131A18'],
  ['#33231C', '#1E1511'],
  ['#24311F', '#161C13'],
];

export default function Reflection() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroller = useRef<ScrollViewInstance>(null);
  const [index, setIndex] = useState(0);
  const life = useLife();
  const now = useRuntimeStore((s) => s.now);
  const progress = useProgress();
  const r = weeklyReflection(progress.summaries, progress.baseline, now);
  const weekPay = life.pay
    .filter((d) => d.final && r?.days.includes(d.day))
    .reduce((sum, d) => sum + d.money, 0);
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
  const recap = weekRecap(
    life.story,
    r.days,
    currentWish(progress.summaries, progress.baseline, r.weekStart),
  );
  const wish = recap.wish;
  const growth = [
    ...recap.promotions.map((rank) => {
      const copy = promotionCopy(rank);
      return `${copy.title} ${copy.raise}`;
    }),
    ...recap.masteries.map((m) => masteryCopy(m.hobby, m.level)),
  ];
  const recapCards: { key: string; body: ReactNode }[] = [];
  if (recap.moments.length > 0)
    recapCards.push({
      key: 'moments',
      body: (
        <>
          <AppText variant="label" tone="lightMuted">
            John’s week
          </AppText>
          {recap.moments.map((m) => (
            <View key={m.id} style={styles.moment}>
              <AppText variant="caption" tone="lightMuted">
                {weekdayOf(m.day)}
              </AppText>
              <AppText variant="heading" tone="light">
                {m.text}
              </AppText>
            </View>
          ))}
        </>
      ),
    });
  if (wish)
    recapCards.push({
      key: 'wish',
      body: (
        <>
          <AppText variant="label" tone="lightMuted">
            His wish
          </AppText>
          <AppText variant="title" tone="light">
            {wish.wish.want}
          </AppText>
          <AppText variant="heading" tone="light">
            {wish.done
              ? `It came true. +${formatCoins(wish.wish.lifePoints)} Life Points`
              : r.partial
                ? `${wish.progress} of ${wish.target} so far`
                : `${wish.progress} of ${wish.target}. A new wish comes on Monday`}
          </AppText>
        </>
      ),
    });
  if (growth.length > 0)
    recapCards.push({
      key: 'growth',
      body: (
        <>
          <AppText variant="label" tone="lightMuted">
            Moving up
          </AppText>
          {growth.map((line) => (
            <AppText key={line} variant="title" tone="light">
              {line}
            </AppText>
          ))}
        </>
      ),
    });
  const checkInIndex = 4 + recapCards.length;
  const endIndex = checkInIndex + life.goalReviews.length;
  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(endIndex, i));
    scroller.current?.scrollTo({ x: next * width, animated: true });
    setIndex(next);
  };
  /** Left third of the screen goes back, the rest forward. */
  const turnFrom = (i: number) => (e: GestureResponderEvent) =>
    // Not `locationX`, which is relative to the text or bubble under the finger.
    goTo(e.nativeEvent.pageX < width / 3 ? i - 1 : i + 1);
  const cards: ReactNode[] = [
    <Card key="time" active={index === 0}>
      <AppText variant="label" tone="lightMuted">
        {weekLabel}
      </AppText>
      <AppText variant="title" tone="light">
        On a typical day you spent
      </AppText>
      <CountUp
        value={r.avgPerDay}
        playKey={index === 0}
        suffix=" min"
        variant="display"
        tone="light"
        style={styles.big}
      />
      <AppText variant="heading" tone="light">
        {r.vsBaselinePct === null
          ? 'in the apps you limit'
          : r.vsBaselinePct <= 0
            ? `${Math.abs(r.vsBaselinePct)}% less than before you started`
            : `${r.vsBaselinePct}% more than your baseline. Fresh week, fresh start`}
      </AppText>
    </Card>,
    <Card key="good" active={index === 1}>
      <AppText variant="label" tone="lightMuted">
        Good days
      </AppText>
      <View style={styles.dots}>
        {Array.from({ length: 7 }, (_, i) => (
          <Animated.View key={`${i}-${index === 1}`} entering={appear(150 + i * 60)}>
            <Icon
              name={icons.leaf}
              size={28}
              color={i < r.goodDays ? '#7FB069' : 'rgba(239,233,222,0.16)'}
            />
          </Animated.View>
        ))}
      </View>
      <AppText variant="title" tone="light">
        {r.goodDays === 0
          ? 'No full days under your limits yet. That is what next week is for'
          : `${r.goodDays} day${r.goodDays === 1 ? '' : 's'} with every limit kept`}
      </AppText>
    </Card>,
    <Card key="urges" active={index === 2}>
      <AppText variant="label" tone="lightMuted">
        Urges resisted
      </AppText>
      <CountUp
        value={r.urgesResisted}
        playKey={index === 2}
        variant="display"
        tone="light"
        style={styles.big}
      />
      <AppText variant="title" tone="light">
        {r.urgesResisted === 0
          ? 'Every "Let him work" on the block screen counts here'
          : 'times you hit the wall and walked away'}
      </AppText>
      <AppText variant="body" tone="lightMuted">
        {r.unlocks === 0
          ? 'No unlocks'
          : `${r.unlocks} mindful unlock${r.unlocks === 1 ? '' : 's'}`}
      </AppText>
    </Card>,
    <Card key="best" active={index === 3}>
      <AppText variant="label" tone="lightMuted">
        Your best day
      </AppText>
      {r.bestDay ? (
        <>
          <AppText variant="display" tone="light" style={styles.big}>
            {WEEKDAYS[new Date(r.bestDay.start).getDay()]}
          </AppText>
          <AppText variant="title" tone="light">
            Only {r.bestDay.minutes} minutes in your limited apps
          </AppText>
        </>
      ) : (
        <AppText variant="title" tone="light">
          Your best day will show up here once your baseline week is over
        </AppText>
      )}
    </Card>,
    ...recapCards.map((c, k) => (
      <Card key={c.key} active={index === 4 + k}>
        {c.body}
      </Card>
    )),
    ...life.goalReviews.map((review, k) => (
      <Card key={review.goal} active={index === checkInIndex + k}>
        <GoalCheckIn
          review={review}
          onPress={turnFrom(checkInIndex + k)}
          onNext={() => goTo(checkInIndex + k + 1)}
        />
      </Card>
    )),
    <Card key="end" active={index === endIndex}>
      <Animated.View entering={appear()} style={styles.companion}>
        <PixelScene
          scene={life.hobbies.at(-1) ?? 'reading'}
          size={Math.min(width - space.xl * 2, 224)}
        />
      </Animated.View>
      <AppText variant="title" tone="light" align="center">
        {r.minutesReclaimed > 0
          ? `${formatMinutes(r.minutesReclaimed)} reclaimed. John earned ${formatCoins(weekPay)} coins.`
          : `John earned ${formatCoins(weekPay)} coins. Next week, let's win some time back.`}
      </AppText>
      <Button label="Done" onPress={close} />
    </Card>,
  ];

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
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
            // An accessible parent would hide the buttons on the later cards from VoiceOver.
            accessible={i < checkInIndex}
            accessibilityRole="button"
            accessibilityLabel="Next"
            // A check-in card scrolls, which it can't inside a pressed parent: it turns the page itself.
            disabled={i >= checkInIndex && i < endIndex}
            onPress={turnFrom(i)}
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
              { backgroundColor: i <= index ? '#EFE9DE' : 'rgba(239,233,222,0.24)' },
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
        <Icon name={icons.close} size={22} color="#EFE9DE" />
      </Pressable>
    </View>
  );
}

/** Re-runs its entrance whenever it becomes the visible card. */
function Card({ active, children }: { active: boolean; children: ReactNode }) {
  return (
    <Animated.View key={String(active)} entering={active ? enter() : undefined} style={styles.card}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#161513' },
  empty: { flex: 1, padding: space.lg, gap: space.lg },
  card: { flex: 1, paddingHorizontal: space.lg, justifyContent: 'center', gap: space.md },
  big: { fontSize: 64, lineHeight: 72 },
  moment: { gap: 2 },
  dots: { flexDirection: 'row', gap: space.sm, marginVertical: space.md },
  companion: { alignSelf: 'center', borderRadius: radius.lg, overflow: 'hidden' },
  segments: { position: 'absolute', left: space.md, right: space.md, flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 2, borderRadius: 1 },
  close: { position: 'absolute', right: space.md },
});
