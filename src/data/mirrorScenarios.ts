export interface MirrorScenario {
  id: string;
  label: string;
  twentyFourTitle: string;
  twentyFourTimeline: Array<{ time: string; event: string }>;
  twentyFourOutcome: string;
  twentyFiveTitle: string;
  twentyFiveTimeline: Array<{ time: string; event: string }>;
  twentyFiveOutcome: string;
}

export const MIRROR_SCENARIOS: MirrorScenario[] = [
  {
    id: 'student',
    label: 'Student',
    twentyFourTitle: 'Rushed between deadlines',
    twentyFourTimeline: [
      { time: '18:00', event: 'Lectures wrap up, rushing home' },
      { time: '21:30', event: 'Assignments & exam prep till late' },
      { time: '23:55', event: 'Closes laptop exhausted—personal project postponed' },
      { time: '00:00', event: 'Alarm set for tomorrow morning' },
    ],
    twentyFourOutcome: 'Classes, assignments, examinations, sleep—and no room for a personal passion.',
    twentyFiveTitle: 'Room to build what matters',
    twentyFiveTimeline: [
      { time: '23:55', event: 'Assignments finished cleanly on time' },
      { time: '24:00', event: 'Secret hour opens—switches on desk lamp' },
      { time: '24:35', event: 'Builds working circuit prototype & plays guitar' },
      { time: '24:59', event: 'Sleeps proud having moved personal work forward' },
    ],
    twentyFiveOutcome: 'The same responsibilities, plus sixty calm minutes to build something you genuinely care about.',
  },
  {
    id: 'professional',
    label: 'Working professional',
    twentyFourTitle: 'Inbox follows midnight',
    twentyFourTimeline: [
      { time: '19:45', event: 'Commute back, lingering status threads' },
      { time: '22:15', event: 'Quick dinner, catching up on chores' },
      { time: '23:59', event: 'Scrolling tiredly, regretting no creative time' },
      { time: '00:00', event: 'Repeat cycle begins immediately' },
    ],
    twentyFourOutcome: 'Meetings, deliveries, errands—with personal curiosity always pushed to next weekend.',
    twentyFiveTitle: 'Reclaiming life after hours',
    twentyFiveTimeline: [
      { time: '23:59', event: 'Work tools locked cleanly in Drawer 24' },
      { time: '24:00', event: 'Sixty unbothered minutes outside work metrics' },
      { time: '24:30', event: 'Reads two chapters & calls family unhurriedly' },
      { time: '24:59', event: 'Enters tomorrow feeling whole, not depleted' },
    ],
    twentyFiveOutcome: 'Work still stays handled, while sixty dedicated minutes belong solely to life beyond the job.',
  },
  {
    id: 'parent',
    label: 'Parent',
    twentyFourTitle: 'Caring for everyone except yourself',
    twentyFourTimeline: [
      { time: '20:30', event: 'Homework, dinner cleanup, packing lunches' },
      { time: '22:45', event: 'Everyone asleep, folding last laundry' },
      { time: '23:59', event: 'Drops straight into sleep without one quiet breath' },
      { time: '06:00', event: 'Morning rush starts all over' },
    ],
    twentyFourOutcome: 'Endless care given outward, leaving zero quiet minutes for personal stillness.',
    twentyFiveTitle: 'Unhurried presence & warmth',
    twentyFiveTimeline: [
      { time: '23:59', event: 'House peaceful, lunches packed cleanly' },
      { time: '24:00', event: 'Warm tea by the window & Ajji’s recipe journal' },
      { time: '24:40', event: 'Twenty minutes painting or reading guilt-free' },
      { time: '24:59', event: 'Restored patience waiting for morning' },
    ],
    twentyFiveOutcome: 'Caring for everyone stays intact—now paired with one calm hour that refills your own cup.',
  },
  {
    id: 'artist',
    label: 'Artist',
    twentyFourTitle: 'Half-finished canvases piling up',
    twentyFourTimeline: [
      { time: '17:30', event: 'Day job ends, cleaning palettes takes half an hour' },
      { time: '21:00', event: 'Errands interrupt creative flow' },
      { time: '23:59', event: 'Just finding focus when midnight forces lights out' },
      { time: '00:00', event: 'Inspiration cools before morning' },
    ],
    twentyFourOutcome: 'Creative ideas sparked daily, yet cut short right as flow begins.',
    twentyFiveTitle: 'Uninterrupted studio hush',
    twentyFiveTimeline: [
      { time: '23:59', event: 'Day duties wrapped cleanly' },
      { time: '24:00', event: 'World pauses—zero messages, zero interruptions' },
      { time: '24:35', event: 'Completes the final verse or gold brushstroke' },
      { time: '24:59', event: 'Leaves finished art drying cleanly for dawn' },
    ],
    twentyFiveOutcome: 'Sixty unbroken midnight minutes where the muse never gets interrupted by tomorrow.',
  },
  {
    id: 'entrepreneur',
    label: 'Entrepreneur',
    twentyFourTitle: 'Firefighting over building',
    twentyFourTimeline: [
      { time: '18:00', event: 'Back-to-back calls and logistics' },
      { time: '22:00', event: 'Invoices and operational firefighting' },
      { time: '23:59', event: 'Too worn out to think long-term' },
      { time: '00:00', event: 'Wakes up reacting again' },
    ],
    twentyFourOutcome: 'Urgent tasks crowd out the visionary product craft you started for.',
    twentyFiveTitle: 'Deep founder craft hour',
    twentyFiveTimeline: [
      { time: '23:59', event: 'Operations closed for the night' },
      { time: '24:00', event: 'Prototypes the feature everyone said could wait' },
      { time: '24:45', event: 'Clear reflection written in Letter to Tomorrow' },
      { time: '24:59', event: 'Calm clarity before morning standups' },
    ],
    twentyFiveOutcome: 'Sixty quiet minutes to invent from first principles rather than merely putting out fires.',
  },
  {
    id: 'fitness',
    label: 'Fitness enthusiast',
    twentyFourTitle: 'Skipped recovery & rushed stretches',
    twentyFourTimeline: [
      { time: '19:00', event: 'Late commute squeezes gym session' },
      { time: '21:15', event: 'Skips stretching & mobility cooldown' },
      { time: '23:59', event: 'Restless mind still wired before sleep' },
      { time: '00:00', event: 'Sore wake-up before next session' },
    ],
    twentyFourOutcome: 'Always squeezing training between meetings while cutting recovery short.',
    twentyFiveTitle: 'Balanced movement & restoration',
    twentyFiveTimeline: [
      { time: '23:59', event: 'Daily obligations checked off' },
      { time: '24:00', event: 'Takes the longer twilight walk under quiet skies' },
      { time: '24:35', event: 'Unrushed mobility, deep breathing, warm tea' },
      { time: '24:59', event: 'Deep restorative sleep begins on time' },
    ],
    twentyFiveOutcome: 'Movement and recovery finally get the unhurried space your body earned.',
  },
];
