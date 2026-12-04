/**
 * Team & Submission Details Configuration
 * ---------------------------------------
 * Edit the values below before submitting your entry for the
 * COGNEX UI/UX Design Battle at KVG College of Engineering.
 * These fields render directly in the site footer.
 */
export interface TeamConfig {
  teamName: string;
  participants: string[];
  eventName: string;
  collegeName: string;
}

export const teamConfig: TeamConfig = {
  teamName: '[Registered Team Name]',
  participants: ['[Full Name of Each Participant]'],
  eventName: 'COGNEX UI/UX Design Battle',
  institutionNameFallback: undefined,
  collegeName: 'KVG College of Engineering',
} as TeamConfig;
