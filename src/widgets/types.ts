/**
 * Everything the home-screen widget shows. Widget layouts cannot import or
 * compute, so the app formats every string before sending a snapshot.
 */
export type CompanionWidgetProps = {
  /** e.g. "John is working". */
  title: string;
  /** e.g. "Work · until 17:00". */
  subtitle: string;
  streak: number;
  /** Pre-formatted coin balance. */
  money: string;
  /** file:// URI of John's frame in the App Group container; empty before the first export. */
  image: string;
};

export const EMPTY_WIDGET: CompanionWidgetProps = {
  title: 'Open john. to meet John',
  subtitle: '',
  streak: 0,
  money: '0',
  image: '',
};
