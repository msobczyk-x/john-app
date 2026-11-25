import { HStack, Image, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  containerBackground,
  font,
  foregroundStyle,
  monospacedDigit,
  padding,
  resizable,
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
  const accent = dark ? '#8DB57F' : '#3F6B3A';
  return (
    <VStack
      alignment="leading"
      spacing={2}
      modifiers={[
        containerBackground(dark ? '#1C1A18' : '#F7F4EE', 'widget'),
        widgetURL('screentimeblock://'),
      ]}
    >
      <HStack spacing={4}>
        <Image systemName="flame.fill" size={13} color={accent} />
        <Text
          modifiers={[
            font({ size: 13, weight: 'semibold' }),
            monospacedDigit(),
            foregroundStyle(ink),
          ]}
        >
          {`${props.streak}`}
        </Text>
        <Spacer />
        <Image systemName="dollarsign.circle.fill" size={13} color={accent} />
        <Text modifiers={[font({ size: 13 }), monospacedDigit(), foregroundStyle(muted)]}>
          {props.money}
        </Text>
      </HStack>
      {props.image ? (
        <Image
          uiImage={props.image}
          modifiers={[resizable(), aspectRatio({ ratio: 1, contentMode: 'fit' })]}
        />
      ) : (
        <Spacer />
      )}
      <Text modifiers={[font({ size: 14, weight: 'semibold' }), foregroundStyle(ink)]}>
        {props.title}
      </Text>
      <Text modifiers={[font({ size: 11 }), foregroundStyle(muted), padding({ top: 1 })]}>
        {props.subtitle}
      </Text>
    </VStack>
  );
};

export default createWidget('CompanionWidget', CompanionWidgetLayout, {
  title: 'Open john. to meet John',
  subtitle: '',
  streak: 0,
  money: '0',
  image: '',
});
