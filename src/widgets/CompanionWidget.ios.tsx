import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  containerBackground,
  font,
  foregroundStyle,
  monospacedDigit,
  padding,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { CompanionWidgetProps } from './types';

// Widget layouts run in a separate runtime: no hooks, no module-scope values,
// so colours are literals (the warm ramp and moss accent from src/ui/theme.ts)
// and all text arrives pre-formatted in props.
const CompanionWidgetLayout = (props: CompanionWidgetProps, env: WidgetEnvironment) => {
  'widget';
  const dark = env.colorScheme === 'dark';
  const ink = dark ? '#EFE9DE' : '#1F1B16';
  const muted = dark ? '#8A847A' : '#7B7266';
  const leaf = dark ? '#7FB069' : '#5E8C4A';
  return (
    <VStack
      alignment="leading"
      spacing={4}
      modifiers={[
        containerBackground(dark ? '#1C1A18' : '#FDFBF7', 'widget'),
        widgetURL('screentimeblock://'),
      ]}
    >
      <HStack spacing={4}>
        <Image systemName="leaf.fill" size={15} color={leaf} />
        <Text
          modifiers={[
            font({ size: 15, weight: 'semibold' }),
            monospacedDigit(),
            foregroundStyle(ink),
          ]}
        >
          {`${props.streak}`}
        </Text>
        <Spacer />
        <Text modifiers={[font({ size: 12 }), monospacedDigit(), foregroundStyle(muted)]}>
          {`Level ${props.level}`}
        </Text>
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
  title: 'Open the app to hatch',
  budget: '',
  streak: 0,
  level: 1,
});
