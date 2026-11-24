import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Companion, type CompanionMood } from '@/ui/skia/companion';
import { palette, radius, space } from '@/ui/theme';

const moods: CompanionMood[] = ['happy', 'neutral', 'sleepy'];

export default function CompanionSpike() {
  const { width } = useWindowDimensions();
  const [mood, setMood] = useState<CompanionMood>('happy');
  const [health, setHealth] = useState(100);

  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={styles.container}>
      {/* Clip on a wrapper: Android ignores overflow/borderRadius set on the Skia canvas itself. */}
      <View style={styles.canvas}>
        <Companion size={width - space.md * 2} mood={mood} health={health} />
      </View>

      <Text style={styles.label}>Mood</Text>
      <View style={styles.row}>
        {moods.map((m) => (
          <Chip key={m} label={m} active={m === mood} onPress={() => setMood(m)} />
        ))}
      </View>

      <Text style={styles.label}>Health: {health}</Text>
      <View style={styles.row}>
        <Chip label="−20" onPress={() => setHealth((h) => Math.max(0, h - 20))} />
        <Chip label="+20" onPress={() => setHealth((h) => Math.min(100, h + 20))} />
      </View>

      <Text style={styles.hint}>
        Drag anywhere and the eyes follow you. Tap the body to poke it.
      </Text>
    </ScrollView>
  );
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.pressed]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { padding: space.md, gap: space.sm },
  canvas: { borderRadius: radius.lg, overflow: 'hidden' },
  label: { marginTop: space.sm, fontSize: 13, fontWeight: '500', color: palette.inkMuted },
  row: { flexDirection: 'row', gap: space.sm },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.accentSoft,
  },
  chipActive: { backgroundColor: palette.accent, borderColor: palette.accent },
  chipText: { color: palette.ink, fontWeight: '500' },
  chipTextActive: { color: 'white' },
  pressed: { opacity: 0.7, transform: [{ scale: 0.96 }] },
  hint: { marginTop: space.md, color: palette.inkMuted, fontSize: 13 },
});
