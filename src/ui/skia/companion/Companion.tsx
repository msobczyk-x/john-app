import {
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Oval,
  Path,
  Rect,
  Skia,
  useClock,
  vec,
} from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import {
  interpolateColor,
  type SharedValue,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { Accessory, CompanionStage } from '@/domain/gamification/companion';
import { springs, useTheme } from '@/ui/theme';

import { Accessories } from './Accessories';
import { Garden } from './Garden';
import { skyFor } from './sky';
import { type CompanionMood, moodPose } from './types';

type Props = {
  size: number;
  mood: CompanionMood;
  /** 0 (wilted) … 100 (thriving). Drives colour saturation and posture. */
  health: number;
  /** Growth stage 0–3; the companion springs bigger when it changes. */
  stage?: CompanionStage;
  accessories?: Accessory[];
  /** Plants in the garden around it (one per recent good day). */
  plants?: number;
  /** Local hour 0–23; picks the dawn, day, dusk or night sky. Defaults to midday. */
  hour?: number;
  style?: StyleProp<ViewStyle>;
};

const STAGE_SCALE: Record<CompanionStage, number> = { 0: 0.78, 1: 0.88, 2: 0.96, 3: 1.04 };

const BLINK_PERIOD_MS = 3800;
const BLINK_DURATION_MS = 160;
const BREATH_PERIOD_MS = 3200;

function lightTap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * Parametric companion rig: every body part is a Skia node whose geometry is
 * derived from shared values on the UI thread, so expressions blend smoothly
 * instead of swapping sprites.
 */
export function Companion({
  size,
  mood,
  health,
  stage = 1,
  accessories = [],
  plants = 0,
  hour = 12,
  style,
}: Props) {
  const reduceMotion = useReducedMotion();
  const clock = useClock();
  const { dark } = useTheme();
  const sky = skyFor(hour, mood, dark);

  const smile = useSharedValue(moodPose[mood].smile);
  const eyeOpen = useSharedValue(moodPose[mood].eyeOpen);
  const vitality = useSharedValue(health / 100);
  const squash = useSharedValue(0);
  const look = useSharedValue({ x: 0, y: 0 });
  const growth = useSharedValue(STAGE_SCALE[stage]);

  useEffect(() => {
    growth.set(withSpring(STAGE_SCALE[stage], springs.bouncy));
  }, [stage, growth]);
  const growthTransform = useDerivedValue(() => [{ scale: growth.get() }]);

  useEffect(() => {
    smile.set(withSpring(moodPose[mood].smile, springs.gentle));
    eyeOpen.set(withSpring(moodPose[mood].eyeOpen, springs.gentle));
  }, [mood, smile, eyeOpen]);

  useEffect(() => {
    vitality.set(withSpring(health / 100, springs.gentle));
  }, [health, vitality]);

  const cx = size / 2;
  const groundY = size * 0.86;
  const bodyW = size * 0.56;
  const bodyH = size * 0.5;
  const eyeR = size * 0.055;
  const eyeDX = size * 0.1;
  const eyeY = groundY - bodyH * 0.62;
  const body = useMemo(() => blobPath(cx, groundY, bodyW, bodyH), [cx, groundY, bodyW, bodyH]);

  const breath = useDerivedValue(() =>
    reduceMotion ? 0 : Math.sin((clock.value / BREATH_PERIOD_MS) * Math.PI * 2),
  );

  // Posture: a wilted companion slumps (wider + shorter), squash adds the poke "boing".
  const bodyTransform = useDerivedValue(() => {
    const slump = (1 - vitality.value) * 0.12;
    const sy = 1 + breath.value * 0.025 - slump - squash.value * 0.18;
    const sx = 1 - breath.value * 0.012 + slump * 0.6 + squash.value * 0.14;
    return [{ scaleX: sx }, { scaleY: sy }];
  });

  const bodyColor = useDerivedValue(() =>
    interpolateColor(vitality.value, [0, 0.5, 1], ['#9A9AAE', '#8FB8A8', '#6FE3A8']),
  );
  const bellyColor = useDerivedValue(() =>
    interpolateColor(vitality.value, [0, 1], ['#C9C9D6', '#C8F7DE']),
  );

  const blink = useDerivedValue(() => {
    if (reduceMotion) return 1;
    const phase = clock.value % BLINK_PERIOD_MS;
    if (phase > BLINK_DURATION_MS) return 1;
    return Math.abs(Math.cos((phase / BLINK_DURATION_MS) * Math.PI));
  });
  const eyeScaleY = useDerivedValue(() => [
    { scaleY: Math.max(0.06, eyeOpen.value * blink.value) },
  ]);

  const pupilOffset = useDerivedValue(() => {
    const max = eyeR * 0.45;
    const len = Math.hypot(look.value.x, look.value.y) || 1;
    const k = Math.min(1, len / (size * 0.5)) * max;
    return { x: (look.value.x / len) * k, y: (look.value.y / len) * k };
  });
  const leftPupil = useDerivedValue(() =>
    vec(cx - eyeDX + pupilOffset.value.x, eyeY + pupilOffset.value.y),
  );
  const rightPupil = useDerivedValue(() =>
    vec(cx + eyeDX + pupilOffset.value.x, eyeY + pupilOffset.value.y),
  );

  const mouth = useDerivedValue(() => {
    const w = size * 0.09;
    const y = eyeY + size * 0.1;
    return Skia.PathBuilder.Make()
      .moveTo(cx - w, y)
      .quadTo(cx, y + smile.value * size * 0.07, cx + w, y)
      .detach();
  });

  const shadowRect = useDerivedValue(() => {
    const rx = bodyW * 0.5 * (1 + squash.value * 0.15 - breath.value * 0.02);
    return { x: cx - rx, y: groundY - size * 0.025, width: rx * 2, height: size * 0.05 };
  });

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: (e) => {
      'worklet';
      look.set({ x: e.x - cx, y: e.y - eyeY });
      const hitBody = Math.abs(e.x - cx) < bodyW / 2 && e.y > groundY - bodyH && e.y < groundY;
      if (hitBody) {
        squash.set(withSequence(withTiming(1, { duration: 90 }), withSpring(0, springs.bouncy)));
        scheduleOnRN(lightTap);
      }
    },
    onUpdate: (e) => {
      'worklet';
      look.set({ x: e.x - cx, y: e.y - eyeY });
    },
    onFinalize: () => {
      'worklet';
      look.set(withSpring({ x: 0, y: 0 }, springs.gentle));
    },
  });

  return (
    <GestureDetector gesture={pan}>
      <Canvas style={[{ width: size, height: size }, style]}>
        <Rect x={0} y={0} width={size} height={size}>
          <LinearGradient start={vec(0, 0)} end={vec(0, size)} colors={sky.colors} />
        </Rect>
        {sky.phase === 'night' ? <Stars size={size} /> : null}

        <Garden size={size} groundY={groundY} plants={plants} />

        <Group transform={growthTransform} origin={vec(cx, groundY)}>
          <Oval rect={shadowRect} color="rgba(30,29,74,0.15)" />

          <Group transform={bodyTransform} origin={vec(cx, groundY)}>
            <Path path={body} color={bodyColor} />
            <Oval
              rect={{
                x: cx - bodyW * 0.28,
                y: groundY - bodyH * 0.28,
                width: bodyW * 0.56,
                height: bodyH * 0.26,
              }}
              color={bellyColor}
            />

            {[cx - eyeDX, cx + eyeDX].map((ex) => (
              <Group key={ex} transform={eyeScaleY} origin={vec(ex, eyeY)}>
                <Circle cx={ex} cy={eyeY} r={eyeR} color="white" />
              </Group>
            ))}
            <Group transform={eyeScaleY} origin={vec(cx, eyeY)}>
              <Circle c={leftPupil} r={eyeR * 0.5} color="#1F1B16" />
              <Circle c={rightPupil} r={eyeR * 0.5} color="#1F1B16" />
            </Group>

            <Circle
              cx={cx - eyeDX * 1.7}
              cy={eyeY + size * 0.07}
              r={size * 0.028}
              color="rgba(255,120,145,0.35)"
            />
            <Circle
              cx={cx + eyeDX * 1.7}
              cy={eyeY + size * 0.07}
              r={size * 0.028}
              color="rgba(255,120,145,0.35)"
            />

            <Path
              path={mouth}
              style="stroke"
              strokeWidth={size * 0.018}
              strokeCap="round"
              color="#1F1B16"
            />
            <Accessories
              items={accessories}
              size={size}
              cx={cx}
              groundY={groundY}
              bodyW={bodyW}
              bodyH={bodyH}
            />
          </Group>
        </Group>
      </Canvas>
    </GestureDetector>
  );
}

/** A soft gumdrop shape sitting on the ground line. */
function blobPath(cx: number, groundY: number, w: number, h: number) {
  const half = w / 2;
  return Skia.PathBuilder.Make()
    .moveTo(cx - half, groundY)
    .cubicTo(cx - half * 1.08, groundY - h * 0.7, cx - half * 0.6, groundY - h, cx, groundY - h)
    .cubicTo(cx + half * 0.6, groundY - h, cx + half * 1.08, groundY - h * 0.7, cx + half, groundY)
    .quadTo(cx, groundY + h * 0.06, cx - half, groundY)
    .close()
    .detach();
}

/** Fixed star positions as fractions of the scene, kept to the upper sky. */
const STARS = [
  [0.14, 0.12],
  [0.31, 0.2],
  [0.52, 0.08],
  [0.7, 0.17],
  [0.86, 0.1],
  [0.92, 0.3],
  [0.08, 0.32],
] as const;

function Stars({ size }: { size: number }) {
  const reduceMotion = useReducedMotion();
  const clock = useClock();
  return (
    <Group>
      {STARS.map(([x, y], i) => (
        <Star
          key={i}
          index={i}
          x={x * size}
          y={y * size}
          r={size * 0.006}
          clock={clock}
          still={reduceMotion}
        />
      ))}
    </Group>
  );
}

function Star({
  index,
  x,
  y,
  r,
  clock,
  still,
}: {
  index: number;
  x: number;
  y: number;
  r: number;
  clock: SharedValue<number>;
  still: boolean;
}) {
  const opacity = useDerivedValue(() =>
    still ? 0.7 : 0.45 + 0.35 * Math.sin(clock.get() / 900 + index * 1.7),
  );
  return <Circle cx={x} cy={y} r={r} color="#F7F4EE" opacity={opacity} />;
}
