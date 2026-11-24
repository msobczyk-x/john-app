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
  const muted = dark ? '#A9A8C8' : '#6B6A8F';
  return (
    <Box modifiers={[fillMaxSize(), background(dark ? '#1B1A3A' : '#EEEDFF'), paddingAll(14)]}>
      <Box contentAlignment="topStart" modifiers={[fillMaxSize()]}>
        <Text style={{ fontSize: 34 }}>{props.face}</Text>
      </Box>
      <Box contentAlignment="topEnd" modifiers={[fillMaxSize()]}>
        <Column horizontalAlignment="end">
          <Text style={{ fontSize: 16, fontWeight: 'bold' }} color="#FF8A3D">
            {`🔥 ${props.streak}`}
          </Text>
          <Text style={{ fontSize: 12 }} color={muted}>
            {`Lv ${props.level}`}
          </Text>
        </Column>
      </Box>
      <Box contentAlignment="bottomStart" modifiers={[fillMaxSize()]}>
        <Column>
          <Text style={{ fontSize: 15, fontWeight: 'bold' }} color={dark ? '#F2F1FF' : '#1E1D4A'}>
            {props.title}
          </Text>
          <Text style={{ fontSize: 12 }} color={muted}>
            {props.budget}
          </Text>
        </Column>
      </Box>
    </Box>
  );
};

export default createWidget('CompanionWidget', CompanionWidgetLayout, {
  face: '🥚',
  title: 'Open the app to hatch',
  budget: '',
  streak: 0,
  level: 1,
});
