import { type GoalId, MAX_GOALS } from '@/domain/life/goals';

const COUNT_WORD = ['none', 'one', 'two', 'three', 'four', 'five'];

/** What John says before he asks about goals. */
export const INTRO_LINES = [
  "Oh, hi! I'm John. I just moved in.",
  "Here's the thing: my life follows yours. When you put the phone down, I get to live.",
  `So, what do we want more of? Pick up to ${COUNT_WORD[MAX_GOALS]}.`,
] as const;

/** John's reply when a goal is picked. */
export const GOAL_REPLY: Record<GoalId, string> = {
  'scroll-less': 'Same. My thumb is tired from all that scrolling.',
  'sleep-better': 'Yes please. I keep falling asleep with the phone on my face.',
  'focus-work': 'Deal. I want to get somewhere at work, not just look busy.',
  'more-hobby': "There's a book on my shelf I've started four times. Let's finish it.",
  'be-present': "Me too. I'd like to actually see my friends, not just their stories.",
};
