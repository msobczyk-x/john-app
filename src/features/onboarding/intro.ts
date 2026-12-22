import { type GoalId, MAX_GOALS } from '@/domain/life/goals';
import type { IconName } from '@/ui/icons';

const COUNT_WORD = ['none', 'one', 'two', 'three', 'four', 'five'];

/** What John says before he asks about goals. */
export const INTRO_LINES = [
  "Oh, hi! I'm John. I just moved in.",
  "Here's the thing: my life follows yours. When you put the phone down, I get to live.",
  `So, what do we want more of? Pick up to ${COUNT_WORD[MAX_GOALS]}.`,
] as const;

/** Each goal's chip icon and John's reply when it is picked. */
export const GOAL_CHIP: Record<GoalId, { icon: IconName; reply: string }> = {
  'scroll-less': {
    icon: { ios: 'wind', android: 'air' },
    reply: 'Same. My thumb is tired from all that scrolling.',
  },
  'sleep-better': {
    icon: { ios: 'moon', android: 'bedtime' },
    reply: 'Yes please. I keep falling asleep with the phone on my face.',
  },
  'focus-work': {
    icon: { ios: 'scope', android: 'target' },
    reply: 'Deal. I want to get somewhere at work, not just look busy.',
  },
  'more-hobby': {
    icon: { ios: 'book', android: 'menu_book' },
    reply: "There's a book on my shelf I've started four times. Let's finish it.",
  },
  'be-present': {
    icon: { ios: 'person.2', android: 'group' },
    reply: "Me too. I'd like to actually see my friends, not just their stories.",
  },
};
