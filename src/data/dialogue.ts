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
    'Oh! Well, hello there!',
    "You're right on time. Or perhaps a little beyond it.",
    "I'm Miss Minutes, your guide to the hour that shouldn't exist.",
    "Everyone gets twenty-four hours. But what if I told you we'd found another one?",
    "I've got something special to show you. Come on!",
  ],
};

export const CABINET_DIALOGUE: DialogueCue = {
  id: 'cabinet-lost-found',
  speaker: 'Miss Minutes',
  audioSrc: findLocalAudio('cabinet'),
  lines: [
    'Welcome to Midnight Lost & Found.',
    'This is where all those little things you never had time for have been waiting.',
    'Go ahead. Something in here might belong to you.',
  ],
};

export const WORLD_DIALOGUE: DialogueCue = {
  id: 'world-between-seconds',
  speaker: 'Miss Minutes',
  lines: ["For sixty minutes, there's nowhere else you need to be."],
};

export const ARCHITECT_COMPLETE_DIALOGUE: DialogueCue = {
  id: 'architect-complete',
  speaker: 'Miss Minutes',
  lines: ["Sixty minutes, perfectly yours. Now that's what I call time well spent!"],
};

export const SIMULATOR_DIALOGUE: DialogueCue = {
  id: 'simulator-quote',
  speaker: 'Miss Minutes',
  lines: ["Dreams don't always need more years. Sometimes they just need a few more minutes every day."],
};

export const CLAIM_DIALOGUE: DialogueCue = {
  id: 'claim-ticket',
  speaker: 'Miss Minutes',
  audioSrc: findLocalAudio('cameo-bottom'),
  lines: [
    'Congratulations, Timekeeper!',
    'One whole hour. No meetings. No expectations. No one deciding what it should mean.',
    'Whatever you do with it, make it yours.',
  ],
};

export const SECRET_DIALOGUE: DialogueCue = {
  id: 'secret-compartment',
  speaker: 'Miss Minutes',
  lines: ["Oh! You found all of them? Well, this wasn't supposed to be in your timeline."],
};

export const GOODBYE_DIALOGUE: DialogueCue = {
  id: 'footer-goodbye',
  speaker: 'Miss Minutes',
  lines: [
    "Well, that's all the time we've got.",
    'For now, anyway.',
    'See you between today and tomorrow!',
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
      "It's a fictional secret sixty-minute pocket nestled between 23:59:59 and tomorrow—all yours for creating, connecting, or resting without guilt.",
  },
  {
    id: 'faq-how',
    question: 'How does it work?',
    answer:
      'When ordinary clocks freeze at midnight, Drawer 25 slides open. You pick a dream, divide your 60 minutes, seal a note if you like, and claim your souvenir ticket!',
  },
  {
    id: 'faq-choose',
    question: 'Can I choose how to spend it?',
    answer:
      'You bet! Choose any relic from the Museum of Unfinished Dreams, write your own dream, or split your hour across multiple categories in the Time Architect.',
  },
  {
    id: 'faq-rest',
    question: 'What if I just want to rest?',
    answer:
      "Sugar, rest is one of the finest uses of an unregistered hour! Pick the Pillow, sip warm tea, and don't let anyone hurry you.",
  },
  {
    id: 'faq-ticket',
    question: 'Where is my ticket?',
    answer:
      'Head down to Chapter Eleven ("Claim Your 25th Hour")—you can claim your golden ticket anytime without completing every chapter, and download it as a PNG.',
  },
  {
    id: 'faq-fragments',
    question: 'How do I find the secret fragments?',
    answer:
      'Keep your eyes peeled for five glowing brass clock shards tucked across the Hero cabinet, Beyond Midnight portal, Time Mirror, Dream Museum, and Future Simulator!',
  },
];

export interface EdgeCameoCue {
  id: string;
  edge: 'left' | 'right' | 'top' | 'bottom';
  pose: 'Peeking' | 'Waving' | 'Pointing' | 'Surprised' | 'Excited';
  line: string;
}

export const EDGE_CAMEO_QUIPS: EdgeCameoCue[] = [
  {
    id: 'cameo-right-drawer',
    edge: 'right',
    pose: 'Peeking',
    line: "Psst! Slide open Drawer 25 whenever you're ready—your extra hour is tucked right inside!",
  },
  {
    id: 'cameo-left-mirror',
    edge: 'left',
    pose: 'Pointing',
    line: 'Look what happens to an ordinary evening when sixty quiet minutes enter the clock!',
  },
  {
    id: 'cameo-top-watch',
    edge: 'top',
    pose: 'Surprised',
    line: 'Oh hey down there! Spot any shimmering brass clock shards hiding along the corners?',
  },
  {
    id: 'cameo-bottom-cheer',
    edge: 'bottom',
    pose: 'Waving',
    line: "Don't forget to print your golden 25th Hour pass down in Chapter Eleven!",
  },
];

export const VOICE_TUNING = {
  pitch: 1.24,
  rate: 0.99,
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
