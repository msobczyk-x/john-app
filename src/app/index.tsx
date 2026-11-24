import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { palette, radius, space } from '@/ui/theme';

const spikes = [
  {
    href: '/spike/companion',
    title: 'Skia companion',
    body: 'Idle breathing, blinking, eyes that follow your finger, mood and health blending.',
  },
  {
    href: '/spike/screen-time',
    title: 'Screen Time',
    body: 'Permissions, app picker, block/shield, threshold monitoring, shield taps, temporary unlock.',
  },
] as const;

export default function SpikeIndex() {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      {spikes.map((s) => (
        <Link key={s.href} href={s.href} asChild>
          <Pressable style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
            <Text style={styles.title}>{s.title}</Text>
            <Text style={styles.body}>{s.body}</Text>
          </Pressable>
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: space.md, gap: space.md },
  card: {
    backgroundColor: palette.card,
    borderRadius: radius.md,
    padding: space.md,
    gap: space.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.accentSoft,
  },
  pressed: { opacity: 0.7, transform: [{ scale: 0.98 }] },
  title: { fontSize: 17, fontWeight: '600', color: palette.ink },
  body: { fontSize: 14, color: palette.inkMuted },
});
