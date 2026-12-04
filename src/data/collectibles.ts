export interface CollectibleFragment {
  id: string;
  code: string;
  title: string;
  locationLabel: string;
  sectionId: string;
  hint: string;
}

export const COLLECTIBLE_FRAGMENTS: CollectibleFragment[] = [
  {
    id: 'frag-hero',
    code: 'I',
    title: 'Gear of the First Second',
    locationLabel: 'Hero Cabinet',
    sectionId: 'hero-chapter',
    hint: 'Hidden near the brass edge of Drawer 25 in the Hero office.',
  },
  {
    id: 'frag-portal',
    code: 'II',
    title: 'Shard of the Threshold',
    locationLabel: 'Portal Chapter',
    sectionId: 'beyond-midnight-chapter',
    hint: 'Sparks softly inside Chapter Two: Beyond Midnight.',
  },
  {
    id: 'frag-mirror',
    code: 'III',
    title: 'Reflection Pinion',
    locationLabel: 'Time Mirror',
    sectionId: 'time-mirror-chapter',
    hint: 'Glinting along the divider frame in Chapter Five: The Time Mirror.',
  },
  {
    id: 'frag-museum',
    code: 'IV',
    title: 'Relic of Forgotten Dreams',
    locationLabel: 'Museum of Unfinished Dreams',
    sectionId: 'museum-chapter',
    hint: 'Tucked inside the Museum of Unfinished Dreams archive.',
  },
  {
    id: 'frag-simulator',
    code: 'V',
    title: 'Horizon Escapement',
    locationLabel: 'Future Simulator',
    sectionId: 'future-simulator-chapter',
    hint: 'Shimmering beside the 10-year horizon in Chapter Nine.',
  },
];
