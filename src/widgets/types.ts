/**
 * Everything the home-screen widget shows. Widget layouts cannot import or
 * compute, so the app formats every string before sending a snapshot.
 */
export type CompanionWidgetProps = {
  /** e.g. "😊" — the companion's face for the current mood. */
  face: string;
  title: string;
  /** e.g. "Social · 18 min left" or "All limits kept". */
  budget: string;
  streak: number;
  level: number;
};

export const EMPTY_WIDGET: CompanionWidgetProps = {
  face: '🥚',
  title: 'Open the app to hatch',
  budget: '',
  streak: 0,
  level: 1,
};
