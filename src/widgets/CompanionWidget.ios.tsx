import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  padding,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { CompanionWidgetProps } from './types';

// Widget layouts run in a separate runtime: no hooks, no module-scope values,
// so colours are literals and all text arrives pre-formatted in props.
const CompanionWidgetLayout = (props: CompanionWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const dark = env.colorScheme === 'dark';
  const ink = dark ? '#F2F1FF' : '#1E1D4A';
  const muted = dark ? '#A9A8C8' : '#6B6A8F';
  const medium = env.widgetFamily === 'systemMedium';
  return (
    <VStack
      alignment="leading"
      spacing={4}
      modifiers={[
        containerBackground(dark ? '#1B1A3A' : '#EEEDFF', 'widget'),
        widgetURL('screentimeblock://'),
      ]}
    >
      <HStack>
        <Text modifiers={[font({ size: medium ? 44 : 36 })]}>{props.face}</Text>
        <Spacer />
        <VStack alignment="trailing" spacing={0}>
          <Text modifiers={[font({ size: 17, weight: 'bold' }), foregroundStyle('#FF8A3D')]}>
            {`🔥 ${props.streak}`}
          </Text>
          <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(muted)]}>
            {`Lv ${props.level}`}
          </Text>
        </VStack>
      </HStack>
      <Spacer />
      <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(ink)]}>
        {props.title}
      </Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle(muted), padding({ top: 1 })]}>
        {props.budget}
      </Text>
    </VStack>
  );
};

export default createWidget('CompanionWidget', CompanionWidgetLayout, {
  face: '🥚',
  title: 'Open the app to hatch',
  budget: '',
  streak: 0,
  level: 1,
});
