import { Box, Column, Text } from '@expo/ui/jetpack-compose';
import { background, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { CompanionWidgetProps } from './types';

// See CompanionWidget.ios.tsx: layouts cannot read module scope or compute.
// Android widgets render through Glance, which supports alignment but not
// weights or spacing arrangements, so corners are placed with stacked
// full-size Boxes, each aligned to its own corner.
const CompanionWidgetLayout = (props: CompanionWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const dark = env.colorScheme === 'dark';
  const muted = dark ? '#8A847A' : '#7B7266';
  return (
    <Box modifiers={[fillMaxSize(), background(dark ? '#1C1A18' : '#FDFBF7'), paddingAll(16)]}>
      <Box contentAlignment="topStart" modifiers={[fillMaxSize()]}>
        <Text style={{ fontSize: 14, fontWeight: '500' }} color={dark ? '#7FB069' : '#5E8C4A'}>
          {`${props.streak}-day streak`}
        </Text>
      </Box>
      <Box contentAlignment="topEnd" modifiers={[fillMaxSize()]}>
        <Text style={{ fontSize: 12 }} color={muted}>
          {props.money}
        </Text>
      </Box>
      <Box contentAlignment="bottomStart" modifiers={[fillMaxSize()]}>
        <Column>
          <Text style={{ fontSize: 15, fontWeight: '500' }} color={dark ? '#EFE9DE' : '#1F1B16'}>
            {props.title}
          </Text>
          <Text style={{ fontSize: 12 }} color={muted}>
            {props.subtitle}
          </Text>
        </Column>
      </Box>
    </Box>
  );
};

export default createWidget('CompanionWidget', CompanionWidgetLayout, {
  title: 'Open john. to meet John',
  subtitle: '',
  streak: 0,
  money: '0',
  image: '',
});
