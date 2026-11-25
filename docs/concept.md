# john. — product concept

> **A life simulator powered by your real life.**
> Less scrolling. More living.

john. combines three things: digital wellbeing (Screen Time blocking), a virtual
character in the spirit of a Tamagotchi, and a passive game economy. Most mobile
games grow a character while you spend time in the app. Here the character grows
while you put the phone down:

> **The less you use your phone, the better John's life becomes.**

John is both the app and its hero. He is not a mascot for a blocking tool. He is
the main character of a game whose mechanic is your life away from the screen.

Engineering plan: [plan.md](plan.md). Decisions: [adr/](adr/README.md). Exit
criteria per stage: [test-gates.md](test-gates.md).

## 1. Market

Similar apps already exist, which shows there is demand for the category and
also means john. needs a clear differentiator.

- **Focus Friend** is the closest popular competitor. A character knits during
  focus sessions, and the user earns currency to decorate a room. It reached #1
  on the US App Store in 2025.
- **alive: screen time pet** is a direct competitor. It combines app limits,
  automatic block schedules, streaks, a virtual pet and a currency for items.
- **Finch** builds an emotional bond with a pet through self-care habits.
- **Forest** grows trees during focus sessions. A JMIR study (2023) found that
  users rated it well partly because of the gamification, although gamification
  alone does not guarantee lasting habit change.

**Where john. wins:** it is not another Pomodoro timer with an avatar. It is an
**idle life simulator connected to Screen Time**. John has a whole life, not one
activity during a focus session.

| Feature                            | Focus Friend         | john.            |
| ---------------------------------- | -------------------- | ---------------- |
| Virtual character                  | Yes                  | Yes              |
| Apartment customization            | Yes                  | Yes              |
| Focus sessions                     | Yes                  | Yes              |
| Automatic rhythm of the whole day  | Not core             | Yes              |
| Character career growth            | Not core             | Yes (post-MVP)   |
| Hobbies and skill growth           | Not core             | Yes              |
| Progress measured against baseline | Not core             | Yes              |
| Life simulation                    | Limited              | Core mechanic    |
| Passive progression                | Mostly session-based | Around the clock |

## 2. Core idea: John lives when you live

The user sets up their day once and John's life follows it. There is no timer to
start each time the phone goes down.

| Time        | Block   | John…                                                     | Phone                   |
| ----------- | ------- | --------------------------------------------------------- | ----------------------- |
| 07:00–09:00 | Morning | gets up, has breakfast and coffee, gets ready             | normal                  |
| 09:00–17:00 | Work    | works, earns money and grows his career                   | distractions blocked    |
| 17:00–21:00 | Hobby   | plays guitar, reads, works out or pursues other interests | free-time limit applies |
| 22:00–07:00 | Sleep   | rests                                                     | night restrictions      |

The schedule can be customized for weekends, breaks, shift work and vacations.

## 3. Core loop

Progress is passive. The user opens the app about once a day, sees what changed
in John's life (what he earned, what he did, what is new in the apartment),
maybe buys something, and goes back to their own day. The app does not reward
time spent inside it.

## 4. Economy

Two currencies and one state gauge, plus two XP tracks after the MVP.

| Resource    | How it is earned              | What it is for                                |
| ----------- | ----------------------------- | --------------------------------------------- |
| Money       | Completed worktime            | Furniture, apartment, clothes, equipment      |
| Life Points | Free-time limits kept         | Hobbies, experiences, new skills              |
| Happiness   | A balanced day                | John's state, animations, extra possibilities |
| Career XP   | Regular work (post-MVP)       | Promotions, new jobs and positions            |
| Hobby XP    | Regular hobby time (post-MVP) | Character skill growth                        |

**Apartment progression:** a small flat at level 1, a comfortable flat at level
5, a fully developed space at level 15. Later John can change jobs, buy a car,
travel, adopt pets and unlock new locations, which gives months of progression
without new Screen Time features.

## 5. Baseline, improvement and multipliers

john. rewards **individual improvement**, not only people who already use their
phone little. The main metric is **Distractive Screen Time**, the time spent in
apps the user marked as distracting. Maps, banking, messaging and work tools are
not the problem.

Three reference points:

- **Initial baseline** is fixed, taken from the first week.
- **Rolling baseline** is updated from the last 28 days.
- **Personal goal** is the amount the user considers healthy.

Once the goal is reached, the user keeps the full bonus for maintaining it.
Otherwise the system would push for endless reduction even when it is no longer
needed.

**Worked example** (starting balance, to be tuned):

| Input                            | Value          |
| -------------------------------- | -------------- |
| Baseline distractive screen time | 6h 0m          |
| Today                            | 3h 0m          |
| Improvement                      | 50.0%          |
| Streak                           | 7 days         |
| Worktime completed               | 6 h            |
| Base rate                        | 100 coins/h    |
| Improvement multiplier           | ×1.50          |
| Streak multiplier                | ×1.07          |
| Final multiplier                 | ×1.605 (≈1.60) |
| **John's earnings today**        | **963 coins**  |

Opening a distracting app lowers **today's bonus**. It never takes away what John
already earned or owns.

## 6. The blocked-app moment

This is the most distinctive feature. Instead of a generic "limit reached"
message, the user sees John busy with something.

> **John is working.**
> He's trying to finish his work. Let's give him some time.
> Worktime ends at 17:00.
>
> [ Let him work ] [ I need access ]

| John is… | Shield title                            |
| -------- | --------------------------------------- |
| Working  | John is working. Let him finish.        |
| Reading  | John is getting to the good part.       |
| Guitar   | John is practicing his favorite song.   |
| Sleeping | John is sleeping. Time to rest?         |
| Training | John is getting stronger.               |
| Painting | John is working on something beautiful. |

The iOS shield is a system screen. It takes a static image, text, colors and two
buttons, so John appears there as a static pixel frame of his current activity.
Animation lives in the app.

## 7. iOS feasibility

| Capability                                  | Feasible                                                                        |
| ------------------------------------------- | ------------------------------------------------------------------------------- |
| Choosing distracting apps                   | Yes                                                                             |
| Automatic worktime schedule                 | Yes                                                                             |
| Blocking apps                               | Yes                                                                             |
| Usage threshold monitoring                  | Yes                                                                             |
| Custom shield text                          | Yes                                                                             |
| Static John image on the shield             | Yes (needs a library patch, see [ADR 0005](adr/0005-cozy-pixel-art-in-skia.md)) |
| Full-screen animated John on the shield     | No (not in the Shield API)                                                      |
| Screen Time statistics view                 | Yes (native report, sandboxed)                                                  |
| Exact usage numbers feeding the economy     | Limited                                                                         |
| Passive life simulation                     | Yes                                                                             |
| Preventing an adult from removing the block | Not guaranteed                                                                  |

Exact usage minutes cannot leave the `DeviceActivityReport` extension, and the EU
direct activity API needs a separate entitlement and is not global. So the
economy runs on what the app does see: completed schedules, threshold events,
shield interactions, unlocks and daily limits kept. The simulation needs no
background process: it stores timestamps, the schedule and events, and
recomputes when the app opens.

## 8. Risks

| Risk                             | Mitigation                                                   |
| -------------------------------- | ------------------------------------------------------------ |
| The app itself becomes addictive | No grinding, no lootboxes, no rewards for opening the app    |
| Users lose interest after a week | Long-term life progression and personalization               |
| Guilt about "neglecting" John    | John never dies, never gets sick, never loses what he bought |
| Too much focus on productivity   | Hobbies, rest and healthy breaks are rewarded too            |
| Gaming the system                | Events logged on device, bonuses capped                      |
| Asset cost                       | Modular character, furniture, rooms and animations           |
| iOS limits                       | Technical proof of concept before growing the game           |
| Looking like competitors         | Simulating a whole life, not a focus session                 |

Opening a distracting app should shrink an extra reward, not take away progress.

## 9. Art direction

**Cozy pixel art with a modern native iOS interface**: nostalgic, warm and
relatively cheap to extend. The feel sits between Stardew Valley, The Sims and
minimal iOS UI. See [ADR 0005](adr/0005-cozy-pixel-art-in-skia.md).

## 10. Business model

Freemium.

| Free                    | Premium                          |
| ----------------------- | -------------------------------- |
| Base character          | Extra customization              |
| Basic app limits        | Advanced blocking profiles       |
| Worktime and hobby time | Extra schedules                  |
| Starter apartment       | New apartments and locations     |
| Basic statistics        | Detailed statistics              |
| Standard progression    | New jobs, hobbies and decor sets |

Prices to test: 19.99 PLN/month, 119.99 PLN/year, 249.99 PLN lifetime.

**In-game currency is never sold.** Buying progress with real money would undo
the core mechanic.

## 11. MVP and success metrics

1. **Technical proof of concept:** Family Controls, automatic schedules,
   threshold monitoring, a custom shield with John, durable event logging.
2. **Core game:** one character, one apartment, four activity states, a passive
   economy, about 20 items to buy.
3. **Habit engine:** onboarding, baselines, goals, statistics, streaks,
   multipliers, weekly summaries.
4. **Product validation:** TestFlight with 30–50 users, at least four weeks,
   measuring time reduction and habit retention.

The north-star metric is **Weekly Time Reclaimed**, not DAU. Also tracked:
retention of active restrictions after 7 and 30 days, and time spent in the app
itself (lower is better).
