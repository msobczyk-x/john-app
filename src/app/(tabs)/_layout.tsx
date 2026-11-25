import { NativeTabs } from 'expo-router/native-tabs';

import { useAppSessions } from '@/features/life/useAppSessions';
import { Celebrations } from '@/features/progress/Celebrations';
import { useTheme } from '@/ui/theme';
import { useWidgetSync } from '@/widgets/useWidgetSync';

export default function TabsLayout() {
  const { colors } = useTheme();
  useWidgetSync();
  useAppSessions();
  return (
    <>
      <NativeTabs
        tintColor={colors.accent}
        backgroundColor={colors.card}
        indicatorColor={colors.raised}
        rippleColor={colors.hairline}
      >
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="day">
          <NativeTabs.Trigger.Icon sf="calendar" md="calendar_today" />
          <NativeTabs.Trigger.Label>Day</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="shop">
          <NativeTabs.Trigger.Icon
            sf={{ default: 'bag', selected: 'bag.fill' }}
            md="shopping_bag"
          />
          <NativeTabs.Trigger.Label>Shop</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="progress">
          <NativeTabs.Trigger.Icon sf="chart.bar.fill" md="bar_chart" />
          <NativeTabs.Trigger.Label>Progress</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>
      <Celebrations />
    </>
  );
}
