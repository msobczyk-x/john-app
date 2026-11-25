import type { CompanionWidgetProps } from './types';

// Same extension as the .ios/.android files on purpose: Metro tries platform
// suffixes per extension, so a `.ts` fallback would shadow `.ios.tsx`.
/** Platforms without widgets (web, tests): updates are no-ops. */
const CompanionWidget = {
  updateSnapshot: (_props: CompanionWidgetProps) => {},
  updateTimeline: (_entries: { date: Date; props: CompanionWidgetProps }[]) => {},
  reload: () => {},
};

export default CompanionWidget;
