import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DEFAULT_ARCHITECT_ALLOCATIONS } from '../data/architectData';
import { PersonalityId } from '../data/quizData';
import { COLLECTIBLE_FRAGMENTS } from '../data/collectibles';

export interface GeneratedTicketData {
  holderName: string;
  dreamText: string;
  personalityTitle: string;
  issuedOn: string;
  ticketId: string;
}

export interface TimeCapsuleEntry {
  message: string;
  sealedAtIso: string | null;
  isSealed: boolean;
}

export interface ExperienceState {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  volume: number;
  captionsEnabled: boolean;
  reducedMotionOverride: boolean;
  animationsPaused: boolean;
  introCompleted: boolean;
  guideHidden: boolean;
  selectedDreamId: string | null;
  customDreamText: string;
  timePersonality: PersonalityId | null;
  timeAllocation: Record<string, number>;
  timeCapsule: TimeCapsuleEntry;
  collectedFragments: string[];
  generatedTicket: GeneratedTicketData | null;
  secretUnlocked: boolean;
}

const STATE_STORAGE_KEY = 'the-25th-hour:state:v2';

const DEFAULT_STATE: ExperienceState = {
  soundEnabled: false,
  voiceEnabled: true,
  volume: 0.85,
  captionsEnabled: true,
  reducedMotionOverride: false,
  animationsPaused: false,
  introCompleted: false,
  guideHidden: false,
  selectedDreamId: null,
  customDreamText: '',
  timePersonality: null,
  timeAllocation: { ...DEFAULT_ARCHITECT_ALLOCATIONS },
  timeCapsule: {
    message: '',
    sealedAtIso: null,
    isSealed: false,
  },
  collectedFragments: [],
  generatedTicket: null,
  secretUnlocked: false,
};

function loadInitialState(): ExperienceState {
  try {
    const raw = window.localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<ExperienceState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      timeAllocation: {
        ...DEFAULT_ARCHITECT_ALLOCATIONS,
        ...(parsed.timeAllocation ?? {}),
      },
      timeCapsule: {
        ...DEFAULT_STATE.timeCapsule,
        ...(parsed.timeCapsule ?? {}),
      },
      collectedFragments: Array.isArray(parsed.collectedFragments)
        ? parsed.collectedFragments
        : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface ExperienceContextValue {
  state: ExperienceState;
  effectiveReducedMotion: boolean;
  secretModalOpen: boolean;
  setSecretModalOpen: (open: boolean) => void;
  updateState: (updater: (prev: ExperienceState) => ExperienceState) => void;
  collectFragment: (fragmentId: string) => boolean;
  resetExperience: () => void;
}

const ExperienceContext = createContext<ExperienceContextValue | null>(null);

export function ExperienceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ExperienceState>(loadInitialState);
  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return Boolean(window.matchMedia('(prefers-reduced-motion: reduce)')?.matches);
  });
  const [secretModalOpen, setSecretModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (
      state.collectedFragments.length >= COLLECTIBLE_FRAGMENTS.length &&
      !state.secretUnlocked
    ) {
      setState((prev) => ({ ...prev, secretUnlocked: true }));
      setSecretModalOpen(true);
    }
  }, [state.collectedFragments.length, state.secretUnlocked]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const updateState = useCallback((updater: (prev: ExperienceState) => ExperienceState) => {
    setState((prev) => updater(prev));
  }, []);

  const collectFragment = useCallback((fragmentId: string): boolean => {
    let wasNew = false;
    setState((prev) => {
      if (prev.collectedFragments.includes(fragmentId)) return prev;
      wasNew = true;
      const nextFrags = [...prev.collectedFragments, fragmentId];
      return {
        ...prev,
        collectedFragments: nextFrags,
      };
    });
    return wasNew;
  }, []);

  const resetExperience = useCallback(() => {
    try {
      window.localStorage.removeItem(STATE_STORAGE_KEY);
    } catch {
      // ignore
    }
    setSecretModalOpen(false);
    setState(DEFAULT_STATE);
  }, []);

  const effectiveReducedMotion =
    systemReducedMotion || state.reducedMotionOverride || state.animationsPaused;

  return (
    <ExperienceContext.Provider
      value={{
        state,
        effectiveReducedMotion,
        secretModalOpen,
        setSecretModalOpen,
        updateState,
        collectFragment,
        resetExperience,
      }}
    >
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience(): ExperienceContextValue {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error('useExperience must be used inside ExperienceProvider');
  }
  return ctx;
}
