import type { MissMinutesProp } from '../scenes/MissMinutes/MissMinutes3D';

export const RULES_INTRO_HEADER =
  "Now hold on just a minute, Before I hand over the keys to your extra 60 minutes, we gotta go over the ground rules. Time is a delicate little thing—step off the approved path, and you'll create a nasty nexus event. Pay real close attention now!";

export interface TemporalRule {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  theRule: string;
  missMinutesNote: string;
  consequenceAlert: string;
  severity: 'NEXUS RISK' | 'PRUNING RISK' | 'DESYNC RISK' | 'SANCTUARY CLAUSE' | 'CHRONO BONUS';
}

export const GOLDEN_TEMPORAL_RULES: TemporalRule[] = [
  {
    id: 'rule-01',
    number: 'Rule #01',
    title: 'Use It or Lose It',
    subtitle: '(No Time Hoarding)',
    theRule:
      'Your 25th Hour is issued fresh every day at 24:00:00 and expires at 24:60:00. Unused minutes cannot be saved, banked, or rolled over into tomorrow.',
    missMinutesNote:
      "Don't go trying to stockpile hours for the weekend, y'all! A 30-hour Sunday would melt the timeline faster than butter on a hot skillet.",
    consequenceAlert: 'Consequence: Daily temporal expiration resets unused buffer at 24:60:00 sharp.',
    severity: 'NEXUS RISK',
  },
  {
    id: 'rule-02',
    number: 'Rule #02',
    title: 'Zero Temporal Interference',
    subtitle: '(No Rewinding Yesterday)',
    theRule:
      'The 25th Hour exists strictly in a neutral pocket between today and tomorrow. You cannot use this window to undo past mistakes, alter stock prices, or peek at tomorrow\'s headlines.',
    missMinutesNote:
      "What's done is done, friend. Try sneaking back to fix an awkward text from Tuesday, and we'll have to prune your access!",
    consequenceAlert: 'Consequence: Unauthorized timeline edits trigger immediate TVA access pruning.',
    severity: 'PRUNING RISK',
  },
  {
    id: 'rule-03',
    number: 'Rule #03',
    title: 'Strictly Solo — Unless Synchronized',
    subtitle: '(Temporal Pass Handshake)',
    theRule:
      'By default, the outside world pauses while you enter your 25th Hour. To spend the hour with family or friends, both parties must link their Temporal Passes beforehand.',
    missMinutesNote:
      "Nothing ruins a romantic dinner faster than your date being frozen mid-bite because you forgot to sync your clocks!",
    consequenceAlert: 'Consequence: Unsynced companions remain suspended in 23:59:59 stasis.',
    severity: 'DESYNC RISK',
  },
  {
    id: 'rule-04',
    number: 'Rule #04',
    title: 'No Commercial Hustle Overload',
    subtitle: '("The Sanctuary Clause")',
    theRule:
      'Corporate emails, boss calls, and automated notifications are blocked by default during the 25th Hour to protect human sanity.',
    missMinutesNote:
      "We gave you an extra hour to live your life, not to answer Karen's 'quick sync' invite at 12:30 AM. Bless her heart, she can wait till morning.",
    consequenceAlert: 'Consequence: Commercial pings quarantined automatically at the Midnight Firewall.',
    severity: 'SANCTUARY CLAUSE',
  },
  {
    id: 'rule-05',
    number: 'Rule #05',
    title: 'Physical Aging Stays Paused',
    subtitle: '(Outside the Sacred Timeline)',
    theRule:
      'Because the 25th Hour sits outside the Sacred 24-Hour Timeline, your biological clock pauses for those 60 minutes—meaning you gain 365 extra hours of life a year without aging a single second.',
    missMinutesNote: 'Consider it a little complimentary gift from management. You\'re welcome!',
    consequenceAlert: 'Benefit: +365 bonus unaged hours added annually with zero cellular wear.',
    severity: 'CHRONO BONUS',
  },
];

export interface PossibilityCategory {
  id: string;
  tabLabel: string;
  title: string;
  tagline: string;
  whatHappens: string;
  commentary: string;
  prop: MissMinutesProp;
  propLabel: string;
  accentColor: string;
  exampleSchedule: Array<{ time: string; activity: string }>;
}

export const POSSIBILITIES_CATEGORIES: PossibilityCategory[] = [
  {
    id: 'deep-focus',
    tabLabel: '1. Deep Focus & Creation',
    title: 'Deep Focus & Creation',
    tagline: 'Zero pings · Flow-state sanctuary',
    whatHappens:
      'Write that novel, code your side project, practice an instrument, or study in absolute silence with zero phone notifications or interruptions.',
    commentary:
      "No pings, no rings, and nobody asking 'got a sec?' Just you and your big ideas!",
    prop: 'glasses',
    propLabel: 'Prop Equipped: Reading Glasses',
    accentColor: '#ff9e00',
    exampleSchedule: [
      { time: '24:00 – 24:08', activity: 'Silence all feeds, open your notebook or IDE' },
      { time: '24:08 – 24:50', activity: '42 minutes of unbroken creative flow' },
      { time: '24:50 – 25:00', activity: 'Commit progress & leave a clear thread for tomorrow' },
    ],
  },
  {
    id: 'pure-rest',
    tabLabel: '2. Pure, Guilt-Free Rest',
    title: 'Pure, Guilt-Free Rest',
    tagline: 'Unapologetic recovery · Zero backlog',
    whatHappens:
      "Take a full 60-minute power nap, meditate, soak in a bath, or stare at the ceiling without falling behind on tomorrow's to-do list.",
    commentary:
      "Sometimes the most productive thing y'all can do is absolutely nothing at all. Kick your feet up!",
    prop: 'mug',
    propLabel: 'Prop Equipped: Steaming Mug',
    accentColor: '#ffb703',
    exampleSchedule: [
      { time: '24:00 – 24:12', activity: 'Warm herbal mug & dim the brass desk lamp' },
      { time: '24:12 – 24:50', activity: 'Deep restorative nap, soak, or quiet stargazing' },
      { time: '24:50 – 25:00', activity: 'Gentle breathwork before slipping back to midnight' },
    ],
  },
  {
    id: 'loved-ones',
    tabLabel: '3. Synchronized Loved Ones',
    title: 'Synchronized Loved Ones',
    tagline: 'Paired Temporal Passes · Shared presence',
    whatHappens:
      'Sync passes with your partner, kids, or best friend for an unhurried dinner, late-night gaming session, or real conversation while the world stands still.',
    commentary:
      "When the rest of the planet hits pause, you finally get each other's undivided attention.",
    prop: 'headphones',
    propLabel: 'Prop Equipped: Sync Headphones',
    accentColor: '#ff6b00',
    exampleSchedule: [
      { time: '24:00 – 24:05', activity: 'Link two Temporal Passes on the projector pad' },
      { time: '24:05 – 24:48', activity: 'Shared late-night dinner, co-op game, or porch talk' },
      { time: '24:48 – 25:00', activity: 'Clean up together without checking the clock once' },
    ],
  },
  {
    id: 'forgotten-dreams',
    tabLabel: '4. Forgotten Dreams & Hobbies',
    title: 'Forgotten Dreams & Hobbies',
    tagline: 'Someday is right between 24:00 and 25:00',
    whatHappens:
      'Paint, learn a new language, stargaze, cook a complex recipe from scratch, or pick back up the passion you abandoned when life got too busy.',
    commentary:
      "Remember that hobby you swore you'd get back to 'someday'? Well, sugar, someday just arrived!",
    prop: 'paintbrush',
    propLabel: 'Prop Equipped: Artist Paintbrush',
    accentColor: '#d95d00',
    exampleSchedule: [
      { time: '24:00 – 24:10', activity: 'Unpack brushes, ingredients, or dusted guitar case' },
      { time: '24:10 – 24:50', activity: 'Playful curiosity with zero deadlines or metrics' },
      { time: '24:50 – 25:00', activity: 'Snap a sketch or note for tomorrow’s shelf' },
    ],
  },
];

export interface CalculatorActivity {
  id: string;
  label: string;
  weekDesc: (hours: number) => string;
  monthDesc: (hours: number) => string;
  yearDesc: (hours: number, daysAdded: string) => string;
}

export const CALCULATOR_ACTIVITIES: CalculatorActivity[] = [
  {
    id: 'coding-learning',
    label: 'Coding / Learning',
    weekDesc: (hours) =>
      hours === 7
        ? 'Equivalent to nearly a full workday freed up'
        : `Equivalent to ${hours.toFixed(1)} hrs of distraction-free skill sprints`,
    monthDesc: (hours) =>
      hours === 30
        ? 'Enough to master a new skill or finish 4 books'
        : `Enough to ship a working prototype or finish ${(hours / 7.5).toFixed(1)} technical books`,
    yearDesc: (hours, daysAdded) =>
      hours === 365
        ? '15.2 full extra days added to your year!'
        : `${daysAdded} full extra days added to your year!`,
  },
  {
    id: 'sleeping-resting',
    label: 'Sleeping / Resting',
    weekDesc: (hours) =>
      hours === 7
        ? 'Equivalent to nearly a full workday freed up for recovery'
        : `${hours.toFixed(1)} bonus hours of deep guilt-free sleep`,
    monthDesc: (hours) =>
      hours === 30
        ? 'Over three full nights of restored REM recovery'
        : `~${(hours / 8).toFixed(1)} extra full nights of restorative sleep`,
    yearDesc: (hours, daysAdded) =>
      hours === 365
        ? '15.2 full extra days added to your year!'
        : `${daysAdded} full extra days of pure rest added to your year!`,
  },
  {
    id: 'family-time',
    label: 'Family Time',
    weekDesc: (hours) =>
      hours === 7
        ? 'Equivalent to nearly a full workday freed up for loved ones'
        : `${hours.toFixed(1)} unhurried evenings together each week`,
    monthDesc: (hours) =>
      hours === 30
        ? '30 slow dinners, stories, and device-free conversations'
        : `${Math.round(hours)} uninterrupted memory-making sessions this month`,
    yearDesc: (hours, daysAdded) =>
      hours === 365
        ? '15.2 full extra days added to your year!'
        : `${daysAdded} full extra days with people who matter most!`,
  },
  {
    id: 'reading',
    label: 'Reading',
    weekDesc: (hours) =>
      hours === 7
        ? 'Equivalent to nearly a full workday freed up (or ~1 complete book)'
        : `Room for ~${Math.max(1, Math.round(hours * 35))} unhurried pages a week`,
    monthDesc: (hours) =>
      hours === 30
        ? 'Enough to master a new skill or finish 4 books'
        : `Room to finish ~${Math.max(1, Math.round(hours / 7.5))} books cleanly every month`,
    yearDesc: (hours, daysAdded) =>
      hours === 365
        ? '15.2 full extra days added to your year!'
        : `${daysAdded} full extra days (~${Math.max(12, Math.round(hours / 7.5))} books a year)!`,
  },
];

export const CALCULATOR_REACTION_FULL_HOUR =
  "365 extra hours a year! That's over two whole bonus weeks of life—and you didn't even have to break the space-time continuum to get 'em!";
