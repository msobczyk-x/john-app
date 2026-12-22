import { STREAK_MILESTONES } from '../../gamification/streaks';
import type { DaySummary } from '../../gamification/summary';
import { dayKey } from '../../time';
import {
  ANNIVERSARIES,
  dayWithJohn,
  type Holiday,
  holidayOn,
  type Season,
  seasonOf,
} from '../calendar';
import type { Hobby, JohnActivity, LifeBlock } from '../schedule';
import { GOAL_MOMENTS, type GoalLine, goalLines } from './goals';
import { hash } from './hash';
import type { LifeContext, LifeEvent, LifeRule } from './types';

export const MOMENTS_PER_DAY = 2;
const URGES_WORTH_A_LINE = 3;

/** What a finished day held, as far as moments care. */
export type DayFact = {
  day: string;
  workHours: number;
  vacation: boolean;
  /** Still in the settling-in (baseline) week. */
  settling: boolean;
  limitKept: boolean;
  /** No unlocks and no emergency pass. */
  calm: boolean;
  urges: number;
  /** The hobby the plan has for that weekday. */
  hobby: Hobby | null;
  /** Streak milestone reached that day, if any. */
  milestone: number | null;
  /** Limits were set but not all kept: the day still gets a kind line. */
  slip: boolean;
  /** Set on the first finished day of a new season (not on John's first day). */
  newSeason: Season | null;
  holiday: Holiday | null;
  /** Which day with John this was; day 1 is the day he moved in. */
  dayWithJohn: number;
  /** The goal line the day earned, if any. */
  goal: GoalLine | null;
};

export type MomentKind = {
  key: string;
  activity: JohnActivity;
  when: (f: DayFact) => boolean;
  /** `{days}` stands for the day with John. */
  lines: readonly string[];
};

const seasonMoment = (season: Season, lines: readonly string[]): MomentKind => ({
  key: season,
  activity: 'idle',
  when: (f) => !f.vacation && f.newSeason === season,
  lines,
});

const holidayMoment = (holiday: Holiday, lines: readonly string[]): MomentKind => ({
  key: holiday,
  activity: 'idle',
  when: (f) => f.holiday === holiday,
  lines,
});

const hobbyMoment = (hobby: Hobby, lines: readonly string[]): MomentKind => ({
  key: hobby,
  activity: hobby,
  when: (f) => !f.vacation && f.limitKept && f.hobby === hobby,
  lines,
});

/** In priority order: a day tells the first two that apply. */
export const MOMENTS: readonly MomentKind[] = [
  {
    key: 'vacation',
    activity: 'vacation',
    when: (f) => f.vacation,
    lines: [
      'Sent a postcard with a very bad drawing of a seagull.',
      'Fell asleep in the sun with a book on his face.',
      'Found a tiny café and went back twice.',
      'Swam until his fingers went wrinkly.',
      'No alarm, no inbox. Just a long breakfast.',
    ],
  },
  {
    key: 'anniversary',
    activity: 'coffee',
    when: (f) => (ANNIVERSARIES as readonly number[]).includes(f.dayWithJohn),
    lines: [
      '{days} days in the flat today. He baked a small cake for it.',
      'Day {days} with you. He wrote the number on the calendar and drew a star.',
      'It has been {days} days since the first box was unpacked.',
      'Day {days}. The flat finally smells like home.',
    ],
  },
  holidayMoment('christmas', [
    'Hung one more bauble on the tree. It is getting crowded.',
    'Wrapped presents badly and very happily.',
    'Called his mum and they sang one carol, off key.',
    'Ate far too many biscuits and regrets nothing.',
  ]),
  holidayMoment('newYear', [
    'Wrote three hopes for the new year and stuck them on the fridge.',
    'Watched the fireworks from the window with a mug of cocoa.',
    'Stayed up until midnight, then fell asleep on the sofa at five past.',
    'Bought a new calendar and filled in the birthdays first.',
  ]),
  {
    key: 'milestone',
    activity: 'idle',
    when: (f) => !f.vacation && f.milestone !== null,
    lines: [
      'Good days keep stacking up. He wrote the number on the fridge.',
      'Bought himself a slice of cake to mark the streak.',
      'Looked back at the week and smiled.',
      'His mum says he sounds lighter on the phone lately.',
    ],
  },
  ...GOAL_MOMENTS,
  seasonMoment('winter', [
    'First snow of the winter. He pressed his nose to the window.',
    'Got the warm blanket out of the cupboard. Winter is here.',
    'Frost on the window this morning. He drew a smiley in it.',
    'Made the first big pot of soup of the winter.',
  ]),
  seasonMoment('spring', [
    'The tree outside is in blossom. Spring, finally.',
    'Opened the window wide for the first time this year.',
    'Heard the birds before the alarm. Spring is back.',
    'Swapped the heavy coat for a light jacket.',
  ]),
  seasonMoment('summer', [
    'The first properly hot day. Ice lolly on the balcony.',
    'Summer light until late. He read outside until nine.',
    'Bought strawberries at the market and ate them on the way home.',
    'Slept with the window open and woke to sunshine.',
  ]),
  seasonMoment('autumn', [
    'The leaves are turning. He kicked through a pile on the way home.',
    'First chilly morning. Out came the big jumper.',
    'Made apple crumble. The whole flat smells of cinnamon.',
    'Lit a candle at dinner. The evenings are drawing in.',
  ]),
  {
    key: 'settling',
    activity: 'coffee',
    when: (f) => !f.vacation && f.settling,
    lines: [
      'Still unpacking boxes. Found his favourite mug.',
      'Learned which floorboard creaks.',
      'Met the neighbour on the stairs. She has a cat.',
      'Hung a picture. It is only a little crooked.',
      'Figured out the good spot for morning light.',
    ],
  },
  hobbyMoment('reading', [
    'Finished chapter four. The twist was worth it.',
    'Read on the windowsill until the light went orange.',
    'Lent a book to the neighbour and got a recipe back.',
    'Started a new novel. Already likes the main character.',
    'Underlined a sentence he wants to remember.',
  ]),
  hobbyMoment('guitar', [
    'Got the chord change right three times in a row.',
    'Played a song all the way through without stopping.',
    'Changed the strings. Everything sounds brighter.',
    'Hummed a new tune and wrote it down.',
    'The neighbour knocked to say it sounded nice.',
  ]),
  hobbyMoment('training', [
    'Ran a little further than last week.',
    'Stretched, sweated, and slept like a log.',
    'Did one more push-up than yesterday.',
    'Took the stairs two at a time, just because.',
    'Found a new route through the park.',
  ]),
  hobbyMoment('painting', [
    'Mixed the perfect sunset orange.',
    'Painted the view from the window, pigeons included.',
    'Finally got the shadows on the teapot right.',
    'Started a small painting for his mum.',
    'Spilled blue on the floor. It looks like a lake.',
  ]),
  hobbyMoment('gardening', [
    'The first tomato is turning red. He checked it twice.',
    'Repotted the basil. It looks very pleased about it.',
    'Spent the evening with dirt under his nails, happily.',
    'A new leaf on the lemon tree. He told the neighbour.',
    'Watered everything and sat with the plants a while.',
  ]),
  {
    key: 'work',
    activity: 'working',
    when: (f) => !f.vacation && f.workHours > 0 && f.calm && f.limitKept,
    lines: [
      'Left work on time and called his mum.',
      'Cleared his whole to-do list before lunch.',
      'A colleague thanked him for the help.',
      'Had a really good idea in the afternoon meeting.',
      'Focused all day and still had energy left.',
    ],
  },
  {
    key: 'urges',
    activity: 'idle',
    when: (f) => !f.vacation && f.urges >= URGES_WORTH_A_LINE,
    lines: [
      'Put the phone in a drawer and made soup.',
      'Looked out of the window instead of scrolling.',
      'Picked up a book instead of the phone. Twice.',
      'Went for a walk and left the phone at home.',
    ],
  },
  {
    key: 'weekend',
    activity: 'idle',
    when: (f) => !f.vacation && f.workHours === 0,
    lines: [
      'Slept in and went for a long walk.',
      'Cooked something new. It mostly worked.',
      'Watered the plants and talked to them a bit.',
      'Spent the afternoon at the market.',
      'Tidied the flat and opened every window.',
    ],
  },
  {
    key: 'gentle',
    activity: 'sleeping',
    when: (f) => !f.vacation && f.slip,
    lines: [
      'A slow day. He made tea and went to bed early.',
      'Not every day is big. He watered the plants.',
      'Took it easy and had a warm bath.',
      'Wrapped up in a blanket and rested.',
      'A quiet one. Tomorrow is a new page.',
    ],
  },
  {
    key: 'everyday',
    activity: 'coffee',
    when: (f) => !f.vacation,
    lines: [
      'Made a good cup of coffee and took his time with it.',
      'Waved at the neighbour’s cat.',
      'Bought fresh bread on the way home.',
      'Watched the sky go pink from the balcony.',
      'Wrote a short list of things that went well.',
    ],
  },
];

function hobbyOn(blocks: LifeBlock[], start: number): Hobby | null {
  const weekday = new Date(start).getDay() + 1;
  const block = blocks.find(
    (b) => b.kind === 'hobby' && b.hobby && (!b.weekdays || b.weekdays.includes(weekday)),
  );
  return block?.hobby ?? null;
}

function factFor(
  s: DaySummary,
  previousStreak: number,
  previousDay: string | null,
  workHours: number,
  movedIn: string,
  goal: GoalLine | null,
  ctx: LifeContext,
): DayFact {
  const streak = ctx.streakAfterDay[s.day] ?? 0;
  const limitKept = s.groups.length > 0 && s.groups.every((g) => !g.reached);
  return {
    day: s.day,
    workHours,
    vacation: s.vacation,
    settling: s.baseline,
    limitKept,
    calm: s.unlocks === 0 && s.hardPasses === 0,
    urges: s.urgesResisted,
    hobby: hobbyOn(ctx.day, s.start),
    milestone:
      streak > previousStreak && (STREAK_MILESTONES as readonly number[]).includes(streak)
        ? streak
        : null,
    slip: !s.vacation && s.groups.length > 0 && !s.success,
    newSeason:
      previousDay !== null && seasonOf(previousDay) !== seasonOf(s.day) ? seasonOf(s.day) : null,
    holiday: holidayOn(s.day),
    dayWithJohn: dayWithJohn(s.day, movedIn),
    goal,
  };
}

/**
 * The day's moments: the first kinds that apply. Each kind walks its lines in
 * turn from a start picked by hash, so a line only comes back after all of
 * its siblings were told. `told` counts how often each kind was told before.
 */
function momentsFor(fact: DayFact, told: Map<string, number>): LifeEvent[] {
  return MOMENTS.filter((m) => m.when(fact))
    .slice(0, MOMENTS_PER_DAY)
    .map((m) => {
      const n = told.get(m.key) ?? 0;
      told.set(m.key, n + 1);
      return {
        id: `moment:${fact.day}:${m.key}`,
        day: fact.day,
        kind: 'moment',
        key: m.key,
        activity: m.activity,
        text: m.lines[(hash(m.key) + n) % m.lines.length].replace(
          '{days}',
          String(fact.dayWithJohn),
        ),
      };
    });
}

/** Diary moments for every finished day. */
export const momentsRule: LifeRule = (ctx) => {
  const hours = new Map(ctx.pay.map((p) => [p.day, p.workHours]));
  const told = new Map<string, number>();
  const goals = goalLines(ctx);
  const movedIn = ctx.startedAt !== undefined ? dayKey(ctx.startedAt) : ctx.summaries[0]?.day;
  let previousStreak = 0;
  let previousDay: string | null = null;
  return ctx.summaries.flatMap((s) => {
    if (!s.final) return [];
    const fact = factFor(
      s,
      previousStreak,
      previousDay,
      hours.get(s.day) ?? 0,
      movedIn,
      goals.get(s.day) ?? null,
      ctx,
    );
    previousStreak = ctx.streakAfterDay[s.day] ?? 0;
    previousDay = s.day;
    return momentsFor(fact, told);
  });
};
