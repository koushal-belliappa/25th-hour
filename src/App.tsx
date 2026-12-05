import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ExperienceProvider, useExperience } from './context/ExperienceContext';
import { soundEngine } from './components/audio/soundEngine';
import { LivingCursor } from './components/LivingCursor';
import { FullPageStage3D } from './scenes/Environment/FullPageStage3D';
import { WebGLErrorBoundary } from './components/ui/WebGLErrorBoundary';
import { usePageScroll3D } from './hooks/usePageScroll3D';
import { OpeningSequence } from './components/sections/Intro/OpeningSequence';
import { TopNavAndProgress } from './components/navigation/TopNavAndProgress';
import { HeroSection } from './components/sections/Hero/HeroSection';
import { TimePortalSection } from './components/sections/TimePortal/TimePortalSection';
import { LostAndFoundSection } from './components/sections/LostAndFound/LostAndFoundSection';
import { FrozenWorldSection } from './components/sections/FrozenWorld/FrozenWorldSection';
import { TimeMirrorSection } from './components/sections/TimeMirror/TimeMirrorSection';
import { RulesAndPossibilitiesSection } from './components/sections/RulesAndPossibilities/RulesAndPossibilitiesSection';
import { DreamMuseumSection } from './components/sections/DreamMuseum/DreamMuseumSection';
import { PersonalityQuizSection } from './components/sections/PersonalityQuiz/PersonalityQuizSection';
import { TimeArchitectSection } from './components/sections/TimeArchitect/TimeArchitectSection';
import { FutureSimulatorSection } from './components/sections/FutureSimulator/FutureSimulatorSection';
import { TimeCapsuleSection } from './components/sections/TimeCapsule/TimeCapsuleSection';
import { ClaimHourSection } from './components/sections/ClaimHour/ClaimHourSection';
import { CollectiblesHud } from './components/collectibles/CollectiblesHud';
import { DepartmentModal } from './components/sections/SecretEnding/DepartmentModal';
import { AskMissMinutesWidget } from './components/character/AskMissMinutesWidget';
import {
  MissMinutesEdgeCameo,
  triggerMissMinutesProtocolAlert,
} from './components/character/MissMinutesEdgeCameo';
import { FooterGoodbyeSection } from './components/sections/Footer/FooterGoodbyeSection';
import { isWebGLAvailable } from './utils/webgl';

function ExperienceAppShell() {
  const { state, effectiveReducedMotion, updateState } = useExperience();
  const [introOpen, setIntroOpen] = useState<boolean>(() => !state.introCompleted);
  const [startVoiced, setStartVoiced] = useState<boolean>(false);
  const [replayToken, setReplayToken] = useState<number>(0);
  const [webglSupported] = useState<boolean>(() => isWebGLAvailable());

  const mainShellRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingSkipFocusRef = useRef<boolean>(false);

  usePageScroll3D(!introOpen, effectiveReducedMotion);

  // Sync audio preferences strictly with explicit user state
  useEffect(() => {
    soundEngine.syncSettings(state.soundEnabled, state.volume);
    return () => {
      soundEngine.syncSettings(false, state.volume);
    };
  }, [state.soundEnabled, state.volume]);

  // Lock page scroll & mark underlying app inert while intro sequence is open
  useEffect(() => {
    if (introOpen) document.body.classList.add('intro-locked');
    else document.body.classList.remove('intro-locked');
    return () => document.body.classList.remove('intro-locked');
  }, [introOpen]);

  useLayoutEffect(() => {
    const el = mainShellRef.current as (HTMLDivElement & { inert?: boolean }) | null;
    if (el) el.inert = introOpen;
  }, [introOpen]);

  useEffect(() => {
    if (!introOpen && pendingSkipFocusRef.current) {
      pendingSkipFocusRef.current = false;
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [introOpen]);

  const handleHearMissMinutes = useCallback(() => {
    soundEngine.stopSpeech();
    soundEngine.unlock();
    updateState((prev) => ({ ...prev, soundEnabled: true }));
    setStartVoiced(true);
    setReplayToken((n) => n + 1);
  }, [updateState]);

  const handleIntroComplete = useCallback(
    (viaSkip: boolean, scrollTargetId?: string) => {
      soundEngine.stopSpeech();
      if (viaSkip) {
        pendingSkipFocusRef.current = true;
        window.setTimeout(() => triggerMissMinutesProtocolAlert('skip-attempt'), 380);
      }
      updateState((prev) => ({ ...prev, introCompleted: true }));
      setIntroOpen(false);
      if (scrollTargetId) {
        window.setTimeout(() => {
          document.getElementById(scrollTargetId)?.scrollIntoView({
            behavior: effectiveReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    },
    [updateState, effectiveReducedMotion]
  );

  const handleReplayIntro = useCallback(() => {
    soundEngine.stopSpeech();
    setStartVoiced(state.soundEnabled && state.voiceEnabled);
    setIntroOpen(true);
    setReplayToken((n) => n + 1);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [state.soundEnabled, state.voiceEnabled]);

  return (
    <div className="app-root">
      <LivingCursor reducedMotion={effectiveReducedMotion} />

      {webglSupported && !introOpen && (
        <WebGLErrorBoundary fallback={null}>
          <FullPageStage3D reducedMotion={effectiveReducedMotion} />
        </WebGLErrorBoundary>
      )}

      <OpeningSequence
        isOpen={introOpen}
        webglSupported={webglSupported}
        replayToken={replayToken}
        startVoiced={startVoiced}
        onHearMissMinutes={handleHearMissMinutes}
        onComplete={handleIntroComplete}
      />

      <div ref={mainShellRef} className="experience-shell" aria-hidden={introOpen}>
        <TopNavAndProgress introOpen={introOpen} onReplayIntro={handleReplayIntro} />

        <main id="main-content">
          <HeroSection
            webglSupported={webglSupported}
            headingRef={headingRef}
            introOpen={introOpen}
          />
          <TimePortalSection webglSupported={webglSupported} />
          <LostAndFoundSection webglSupported={webglSupported} />
          <FrozenWorldSection webglSupported={webglSupported} />
          <RulesAndPossibilitiesSection webglSupported={webglSupported} />
          <TimeMirrorSection />
          <DreamMuseumSection />
          <PersonalityQuizSection />
          <TimeArchitectSection />
          <FutureSimulatorSection />
          <TimeCapsuleSection />
          <ClaimHourSection />
        </main>

        <FooterGoodbyeSection onReplayIntro={handleReplayIntro} />

        {!introOpen && (
          <>
            <MissMinutesEdgeCameo webglSupported={webglSupported} />
            <CollectiblesHud />
            <AskMissMinutesWidget />
          </>
        )}

        <DepartmentModal />
      </div>
    </div>
  );
}

export function App() {
  return (
    <ExperienceProvider>
      <ExperienceAppShell />
    </ExperienceProvider>
  );
}

export default App;
