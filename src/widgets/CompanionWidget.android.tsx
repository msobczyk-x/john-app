import { Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import {
  background,
  fillMaxSize,
  fillMaxWidth,
  paddingAll,
} from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { CompanionWidgetProps } from './types';

// See CompanionWidget.ios.tsx: layouts cannot read module scope or compute.
const CompanionWidgetLayout = (props: CompanionWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const dark = env.colorScheme === 'dark';
  return (
    <Column modifiers={[fillMaxSize(), background(dark ? '#1B1A3A' : '#EEEDFF'), paddingAll(14)]}>
      <Row modifiers={[fillMaxWidth()]}>
        <Text style={{ fontSize: 34 }}>{props.face}</Text>
        <Spacer modifiers={[fillMaxWidth(0.4)]} />
        <Column>
          <Text style={{ fontSize: 16, fontWeight: 'bold' }} color="#FF8A3D">
            {`🔥 ${props.streak}`}
          </Text>
          <Text style={{ fontSize: 12 }} color={dark ? '#A9A8C8' : '#6B6A8F'}>
            {`Lv ${props.level}`}
          </Text>
        </Column>
      </Row>
      <Text style={{ fontSize: 15, fontWeight: 'bold' }} color={dark ? '#F2F1FF' : '#1E1D4A'}>
        {props.title}
      </Text>
      <Text style={{ fontSize: 12 }} color={dark ? '#A9A8C8' : '#6B6A8F'}>
        {props.budget}
      </Text>
    </Column>
  );
};

export default createWidget('CompanionWidget', CompanionWidgetLayout, {
  face: '🥚',
  title: 'Open the app to hatch',
  budget: '',
  streak: 0,
  level: 1,
});
