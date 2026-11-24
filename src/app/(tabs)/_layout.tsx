import { NativeTabs } from 'expo-router/native-tabs';

import { Celebrations } from '@/features/progress/Celebrations';
import { useTheme } from '@/ui/theme';
import { useWidgetSync } from '@/widgets/useWidgetSync';

export default function TabsLayout() {
  const { colors } = useTheme();
  useWidgetSync();
  return (
    <>
      <NativeTabs
        tintColor={colors.accent}
        backgroundColor={colors.card}
        indicatorColor={colors.raised}
        rippleColor={colors.hairline}
      >
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Icon sf={{ default: 'leaf', selected: 'leaf.fill' }} md="eco" />
          <NativeTabs.Trigger.Label>Today</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="progress">
          <NativeTabs.Trigger.Icon sf="chart.bar.fill" md="bar_chart" />
          <NativeTabs.Trigger.Label>Progress</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="limits">
          <NativeTabs.Trigger.Icon sf="hourglass" md="hourglass_empty" />
          <NativeTabs.Trigger.Label>Limits</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>
      <Celebrations />
    </>
  );
}
