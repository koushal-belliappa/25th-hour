export type PersonalityId =
  | 'creator'
  | 'dreamer'
  | 'explorer'
  | 'connector'
  | 'restorer';

export interface PersonalityProfile {
  id: PersonalityId;
  badgeTitle: string;
  tagline: string;
  description: string;
  recommendedDreamId: string;
  recommendedAllocations: Record<string, number>;
}

export const PERSONALITY_PROFILES: Record<PersonalityId, PersonalityProfile> = {
  creator: {
    id: 'creator',
    badgeTitle: 'THE CREATOR',
    tagline: 'For people who want time to make, invent and express.',
    description:
      'You come alive when turning raw ideas into tangible craft—music, prototypes, code, or canvas.',
    recommendedDreamId: 'guitar-pick',
    recommendedAllocations: {
      Creativity: 25,
      'Personal projects': 20,
      Learning: 10,
      Rest: 5,
    },
  },
  dreamer: {
    id: 'dreamer',
    badgeTitle: 'THE DREAMER',
    tagline: 'For people who want to pursue forgotten ambitions.',
    description:
      'You protect wonder from daily errands and return to the horizons that first sparked your imagination.',
    recommendedDreamId: 'empty-notebook',
    recommendedAllocations: {
      Creativity: 20,
      Exploration: 20,
      Learning: 10,
      Rest: 10,
    },
  },
  explorer: {
    id: 'explorer',
    badgeTitle: 'THE EXPLORER',
    tagline: 'For people who want to discover new experiences.',
    description:
      'You treat sixty hidden minutes as an open expedition—curious, experimental, and eager to try.',
    recommendedDreamId: 'passport',
    recommendedAllocations: {
      Exploration: 25,
      Learning: 15,
      Health: 10,
      Entertainment: 10,
    },
  },
  connector: {
    id: 'connector',
    badgeTitle: 'THE CONNECTOR',
    tagline: 'For people who want meaningful relationships.',
    description:
      'Time matters most when shared around a kitchen table, over a long phone call, or preserving family stories.',
    recommendedDreamId: 'recipe-card',
    recommendedAllocations: {
      Family: 35,
      Entertainment: 15,
      Rest: 10,
    },
  },
  restorer: {
    id: 'restorer',
    badgeTitle: 'THE RESTORER',
    tagline: 'For people who need peace, rest and balance.',
    description:
      'You know stillness restores every tomorrow—making space for unhurried tea, breath, and calm recovery.',
    recommendedDreamId: 'pillow',
    recommendedAllocations: {
      Rest: 30,
      Health: 20,
      Family: 10,
    },
  },
};

export interface QuizQuestionItem {
  id: string;
  question: string;
  options: Array<{
    label: string;
    personality: PersonalityId;
  }>;
}

export const PERSONALITY_QUIZ_QUESTIONS: QuizQuestionItem[] = [
  {
    id: 'q1',
    question: 'What do you usually wish you had more time for?',
    options: [
      { label: 'Building, writing, or crafting something original', personality: 'creator' },
      { label: 'Returning to an ambition I left on a shelf years ago', personality: 'dreamer' },
      { label: 'Trying unfamiliar skills, routes, or hobbies', personality: 'explorer' },
      { label: 'Being unhurried with the people I love', personality: 'connector' },
      { label: 'Catching my breath in genuine peace and quiet', personality: 'restorer' },
    ],
  },
  {
    id: 'q2',
    question: 'What would your ideal free evening look like?',
    options: [
      { label: 'Desk lamp on, guitar or prototype coming together', personality: 'creator' },
      { label: 'Stargazing, reading, or mapping out a long-held dream', personality: 'dreamer' },
      { label: 'Wandering a quiet street with a camera or notebook', personality: 'explorer' },
      { label: 'Cooking family recipes and laughing around a warm table', personality: 'connector' },
      { label: 'Warm cup of tea while rain taps against the window', personality: 'restorer' },
    ],
  },
  {
    id: 'q3',
    question: 'Which activity makes you forget to check the clock?',
    options: [
      { label: 'Getting lost in design, music, code, or painting', personality: 'creator' },
      { label: 'Imagining bold projects and sketching possibilities', personality: 'dreamer' },
      { label: 'Learning how something new works from scratch', personality: 'explorer' },
      { label: 'Deep late-night conversations with friends or family', personality: 'connector' },
      { label: 'Slowing down completely with zero obligations', personality: 'restorer' },
    ],
  },
  {
    id: 'q4',
    question: 'What have you been postponing lately?',
    options: [
      { label: 'Shipping version 0.1 of my personal side project', personality: 'creator' },
      { label: 'Opening that blank notebook for page one', personality: 'dreamer' },
      { label: 'Planning a trip or taking the scenic longer route', personality: 'explorer' },
      { label: 'Calling someone I miss and keeping an old promise', personality: 'connector' },
      { label: 'Resting properly without feeling guilty about it', personality: 'restorer' },
    ],
  },
];
