export interface ArchitectCategory {
  name: string;
  color: string;
  hint: string;
  unitLabel: string;
  hoursPerUnit: number;
}

export const ARCHITECT_CATEGORIES: ArchitectCategory[] = [
  { name: 'Family', color: '#D4A64E', hint: 'Calls, shared meals, stories', unitLabel: 'unhurried moments', hoursPerUnit: 1.0 },
  { name: 'Learning', color: '#7BB598', hint: 'Books, languages, tutorials', unitLabel: 'deep study chapters', hoursPerUnit: 1.5 },
  { name: 'Creativity', color: '#FF9635', hint: 'Music, writing, painting', unitLabel: 'creative works', hoursPerUnit: 8.0 },
  { name: 'Health', color: '#E07A5F', hint: 'Walks, mobility, cooking', unitLabel: 'active sessions', hoursPerUnit: 0.75 },
  { name: 'Rest', color: '#F4E7CE', hint: 'Tea, silence, recovery', unitLabel: 'restorative evenings', hoursPerUnit: 1.0 },
  { name: 'Personal projects', color: '#B87333', hint: 'Coding, building, prototypes', unitLabel: 'shipped milestones', hoursPerUnit: 12.0 },
  { name: 'Entertainment', color: '#9E7BB5', hint: 'Cinema, games, pure joy', unitLabel: 'guilt-free nights', hoursPerUnit: 1.5 },
  { name: 'Exploration', color: '#5DA9A8', hint: 'Photography, travel planning', unitLabel: 'mini expeditions', hoursPerUnit: 2.0 },
  { name: 'Custom activity', color: '#642C38', hint: 'Your personal focus', unitLabel: 'dedicated sessions', hoursPerUnit: 1.0 },
];

export const DEFAULT_ARCHITECT_ALLOCATIONS: Record<string, number> = {
  Family: 20,
  'Personal projects': 20,
  Learning: 10,
  Rest: 10,
  Creativity: 0,
  Health: 0,
  Entertainment: 0,
  Exploration: 0,
  'Custom activity': 0,
};
