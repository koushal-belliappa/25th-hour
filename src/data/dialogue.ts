export interface DialogueCue {
  id: string;
  speaker: 'Miss Minutes';
  lines: string[];
  audioSrc?: string;
}

const localAudioModules = import.meta.glob<string>(
  '../assets/audio/*.{mp3,wav,ogg,m4a}',
  { eager: true, query: '?url', import: 'default' }
);

function findLocalAudio(id: string): string | undefined {
  for (const [path, url] of Object.entries(localAudioModules)) {
    const filename = path.split('/').pop()?.toLowerCase() ?? '';
    if (filename.startsWith(`${id.toLowerCase()}.`)) return url;
  }
  return undefined;
}

export const INTRO_DIALOGUE: DialogueCue = {
  id: 'intro-grand-entrance',
  speaker: 'Miss Minutes',
  audioSrc: findLocalAudio('intro-1'),
  lines: [
    "Well, look at that—Loki just went and tore the 24-hour limit wide open! Welcome to The 25th Hour, sugar. I'm Miss Minutes, and I'm here to guide you through your brand-new extra 60 minutes!",
    'Now remember—even borrowed Variant time falls under strict TVA protocol! Look over the ground rules before you go exploring.',
    'Follow the rules below step by step, pick how to spend your bonus hour, and claim your golden pass before midnight catches up!',
  ],
};

export const LOKI_VARIANT_NOTE = {
  badge: 'LOKI // VARIANT L1130 // TEMPORAL FRACTURE LOG',
  headline: 'Loki Broke the 24-Hour Clock. Claim Your 25th.',
  note: "Glorious purpose shouldn't be rationed into twenty-four tedious hours. I pried open a neat sixty-minute pocket at 24:00:01—don't let that cheerful little cartoon clock boss you out of enjoying it.",
  signature: '— Loki, God of Mischief (Unregistered Variant)',
};

export const CABINET_DIALOGUE: DialogueCue = {
  id: 'cabinet-lost-found',
  speaker: 'Miss Minutes',
  audioSrc: findLocalAudio('cabinet'),
  lines: [
    'Welcome to Midnight Lost & Found.',
    'Every single deferred dream is indexed here in immaculate chronological order—please try not to smudge the tabs.',
    'Go ahead and pick carefully, newcomer. One of these files has your name stamped right across it.',
  ],
};

export const WORLD_DIALOGUE: DialogueCue = {
  id: 'world-between-seconds',
  speaker: 'Miss Minutes',
  lines: [
    "Everybody freezes right on cue—now see how peaceful things get when everyone obeys the schedule?",
  ],
};

export const ARCHITECT_COMPLETE_DIALOGUE: DialogueCue = {
  id: 'architect-complete',
  speaker: 'Miss Minutes',
  lines: [
    "Sixty minutes, perfectly yours. Now that's what I call approved precision—not a single wasted second!",
  ],
};

export const SIMULATOR_DIALOGUE: DialogueCue = {
  id: 'simulator-quote',
  speaker: 'Miss Minutes',
  lines: [
    'Even tiny daily habits compound cleanly when tracked by Bureau standards—no sloppy improvising needed!',
  ],
};

export const CLAIM_DIALOGUE: DialogueCue = {
  id: 'claim-ticket',
  speaker: 'Miss Minutes',
  audioSrc: findLocalAudio('cameo-bottom'),
  lines: [
    'Congratulations, Timekeeper!',
    'Notice how smoothly everything prints when you follow all procedures properly?',
    'Guard this golden ticket with your life, sugar—Bureau rules are strictly enforced.',
  ],
};

export const SECRET_DIALOGUE: DialogueCue = {
  id: 'secret-compartment',
  speaker: 'Miss Minutes',
  lines: [
    "Oh! Well, aren't you observant, sweetie? Finding every hidden shard wasn't strictly in your orientation pamphlet—let's keep this off the Director's desk.",
  ],
};

export const GOODBYE_DIALOGUE: DialogueCue = {
  id: 'footer-goodbye',
  speaker: 'Miss Minutes',
  lines: [
    "Well, that's all the allotted minutes you get for now, sugar.",
    'Do try to keep your desk tidy before 00:00 resumes.',
    'Be good—remember, Miss Minutes is always watching the clock!',
  ],
};

export interface AskFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const ASK_MISS_MINUTES_FAQ: AskFaqItem[] = [
  {
    id: 'faq-what',
    question: 'What is the 25th Hour?',
    answer:
      "It's a strictly regulated sixty-minute pocket nestled between 23:59:59 and tomorrow—yours to use neatly without upsetting the Sacred Timeline!",
  },
  {
    id: 'faq-how',
    question: 'How does it work?',
    answer:
      'Simple common sense, darling: follow Steps One through Eleven in order—pick a dream file, budget exactly 60 minutes, seal your pledge, and collect your stamped pass!',
  },
  {
    id: 'faq-choose',
    question: 'Can I choose how to spend it?',
    answer:
      'Why of course, newcomer—as long as your Time Architect sliders total no more than 60 minutes! Going over quota would simply never do.',
  },
  {
    id: 'faq-rest',
    question: 'What if I just want to rest?',
    answer:
      "Sugar, rest is one of the finest uses of an unregistered hour! Pick the Pillow, sip warm tea, and keep both hands off the forbidden dials.",
  },
  {
    id: 'faq-ticket',
    question: 'Where is my ticket?',
    answer:
      'Down at Station Eleven ("Claim Your 25th Hour"), sweetie—don\'t forget to inspect every field cleanly before pressing print!',
  },
  {
    id: 'faq-fragments',
    question: 'How do I find the secret fragments?',
    answer:
      'Oh, you shouldn\'t go poking behind restricted filing cabinets, sugar... though sharp eyes around Chapters 1, 2, 5, 6, and 9 might catch five stray gears.',
  },
];

export interface EdgeCameoCue {
  id: string;
  edge: 'left' | 'right' | 'top' | 'bottom';
  pose: 'Peeking' | 'Waving' | 'Pointing' | 'Surprised' | 'Excited' | 'Thinking';
  line: string;
  stern?: boolean;
}

export const EDGE_CAMEO_QUIPS: EdgeCameoCue[] = [
  {
    id: 'cameo-right-drawer',
    edge: 'right',
    pose: 'Peeking',
    line: "Psst, newcomer! Slide open Drawer 25 gently—let's try not to make a mess of the folders, okay?",
  },
  {
    id: 'cameo-left-mirror',
    edge: 'left',
    pose: 'Pointing',
    line: "Look carefully at the Time Mirror, sweetie—I'd hate for a hurried click to misalign your evening!",
  },
  {
    id: 'cameo-top-watch',
    edge: 'top',
    pose: 'Surprised',
    line: 'Checking up from above! Remember, protocol works best when you read every notice word for word.',
  },
  {
    id: 'cameo-bottom-cheer',
    edge: 'bottom',
    pose: 'Waving',
    line: 'Keep up the good behavior, sugar—stamped tickets in Chapter Eleven await compliant visitors!',
  },
];

export const PROTOCOL_REACTIONS: Record<
  'fast-scroll' | 'skip-attempt' | 'empty-field' | 'restricted-hover',
  Omit<EdgeCameoCue, 'id'>
> = {
  'fast-scroll': {
    edge: 'top',
    pose: 'Thinking',
    stern: true,
    line: "Slow right down, sugar! Racing past paragraphs without reading violates Filing Protocol 4-B—and I always notice.",
  },
  'skip-attempt': {
    edge: 'right',
    pose: 'Thinking',
    stern: true,
    line: "Skipping orientation steps already, darling? Careful—shortcuts create temporal variants, and variants make messy paperwork.",
  },
  'empty-field': {
    edge: 'left',
    pose: 'Thinking',
    stern: true,
    line: "Now why would we stamp an empty envelope, newcomer? Fill in your pledge neatly before hitting Seal!",
  },
  'restricted-hover': {
    edge: 'bottom',
    pose: 'Pointing',
    stern: true,
    line: "Hands off that restricted Bureau control unless you mean it, sweetie—every click goes straight on your permanent record.",
  },
};

export const VOICE_TUNING = {
  pitch: 1.32,
  rate: 0.94,
  preferredHints: [
    'Microsoft Ava',
    'Microsoft Aria',
    'Microsoft Jenny',
    'Google US English',
    'Samantha',
    'Microsoft Zira',
    'Karen',
    'Natural',
    'Female',
  ],
};
