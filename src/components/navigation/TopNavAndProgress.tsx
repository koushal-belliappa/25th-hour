import { useEffect, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  Accessibility,
  Menu,
  X,
  Compass,
  Ticket,
} from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import { soundEngine } from '../audio/soundEngine';
import { MissMinutesFallback } from '../character/MissMinutesFallback';
import { MissMinutesAnimationState } from '../../scenes/MissMinutes/MissMinutes3D';

export const CHAPTER_LINKS = [
  { id: 'hero-chapter', num: '01', title: 'The Bureau Office' },
  { id: 'beyond-midnight-chapter', num: '02', title: 'Beyond Midnight' },
  { id: 'cabinet-chapter', num: '03', title: 'Interactive 3D Cabinet' },
  { id: 'world-chapter', num: '04', title: 'A World Between Seconds' },
  { id: 'rules-possibilities-chapter', num: '05', title: 'Rules, Possibilities & Calculator' },
  { id: 'time-mirror-chapter', num: '06', title: 'The Time Mirror' },
  { id: 'museum-chapter', num: '07', title: 'Museum of Unfinished Dreams' },
  { id: 'quiz-chapter', num: '08', title: 'Time Personality' },
  { id: 'architect-chapter', num: '09', title: '60-Minute Architect' },
  { id: 'future-simulator-chapter', num: '10', title: 'Your Future in Extra Hours' },
  { id: 'letter-chapter', num: '11', title: 'Letter to Tomorrow' },
  { id: 'claim-chapter', num: '12', title: 'Claim Your 25th Hour' },
];

interface TopNavProps {
  introOpen: boolean;
  onReplayIntro: () => void;
}

export function TopNavAndProgress({ introOpen, onReplayIntro }: TopNavProps) {
  const { state, effectiveReducedMotion, updateState, resetExperience } = useExperience();
  const [scrollMin, setScrollMin] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [stampFlashKey, setStampFlashKey] = useState(0);
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [miniMood, setMiniMood] = useState<MissMinutesAnimationState>('Idle');

  useEffect(() => {
    const moods: MissMinutesAnimationState[] = ['Idle', 'Peeking', 'Thinking', 'Waving', 'Surprised'];
    const id = window.setInterval(() => {
      setMiniMood((prev) => {
        const nextIdx = (moods.indexOf(prev) + 1) % moods.length;
        return moods[nextIdx];
      });
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setScrollMin(Math.round(ratio * 60));

      // Determine active chapter
      let found = 0;
      CHAPTER_LINKS.forEach((ch, idx) => {
        const el = document.getElementById(ch.id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight * 0.42) found = idx;
        }
      });
      setActiveChapterIdx((prev) => {
        if (prev !== found) setStampFlashKey((k) => k + 1);
        return found;
      });
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  const jumpTo = (id: string) => {
    setChaptersOpen(false);
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: effectiveReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const formattedExtraTime = `+${String(scrollMin).padStart(2, '0')}:00`;
  const activeChapter = CHAPTER_LINKS[activeChapterIdx] ?? CHAPTER_LINKS[0];

  return (
    <>
      <a href="#main-content" className="skip-to-main-link">
        Skip to main content
      </a>

      <header className="site-header" aria-hidden={introOpen}>
        <div className="container site-header-inner">
          <div className="nav-brand-cluster">
            <div className="mini-miss-minutes-nav" aria-hidden="true">
              <MissMinutesFallback animationState={miniMood} compact className="mini-mm-svg" />
            </div>
            <div className="brand-text">
              <span className="brand-title">THE 25TH HOUR</span>
              <span key={stampFlashKey} className="chapter-stamped-pill">
                CH {activeChapter.num} · {activeChapter.title.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Desktop Navigation Controls */}
          <nav className="desktop-nav-actions" aria-label="Primary navigation">
            <div className="nav-popover-anchor">
              <button
                type="button"
                className="btn-engraved-sm"
                aria-expanded={chaptersOpen}
                onClick={() => {
                  setA11yOpen(false);
                  setChaptersOpen((v) => !v);
                }}
                tabIndex={introOpen ? -1 : undefined}
              >
                <Compass size={14} aria-hidden="true" />
                <span>Chapters</span>
              </button>

              {chaptersOpen && !introOpen && (
                <div className="nav-dropdown-panel" role="region" aria-label="Chapter directory">
                  <div className="nav-dropdown-title">BUREAU CHAPTERS (01–12)</div>
                  <ul className="nav-chapter-list">
                    {CHAPTER_LINKS.map((ch, idx) => (
                      <li key={ch.id}>
                        <button
                          type="button"
                          className={`nav-chapter-btn ${idx === activeChapterIdx ? 'is-current' : ''}`}
                          onClick={() => jumpTo(ch.id)}
                        >
                          <span className="ch-code">{ch.num}</span>
                          <span>{ch.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn-engraved-sm"
              aria-pressed={state.soundEnabled}
              onClick={() => {
                soundEngine.unlock();
                updateState((p) => ({ ...p, soundEnabled: !p.soundEnabled }));
              }}
              tabIndex={introOpen ? -1 : undefined}
            >
              {state.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
              <span>{state.soundEnabled ? 'Sound: On' : 'Sound: Off'}</span>
            </button>

            <button
              type="button"
              className="btn-engraved-sm"
              onClick={onReplayIntro}
              tabIndex={introOpen ? -1 : undefined}
            >
              <RotateCcw size={14} aria-hidden="true" />
              <span>Replay intro</span>
            </button>

            <div className="nav-popover-anchor">
              <button
                type="button"
                className="btn-engraved-sm"
                aria-expanded={a11yOpen}
                aria-label="Accessibility and sound controls"
                onClick={() => {
                  setChaptersOpen(false);
                  setA11yOpen((v) => !v);
                }}
                tabIndex={introOpen ? -1 : undefined}
              >
                <Accessibility size={14} aria-hidden="true" />
                <span>Access</span>
              </button>

              {a11yOpen && !introOpen && (
                <div className="nav-dropdown-panel a11y-panel" role="region" aria-label="Accessibility and audio settings">
                  <div className="nav-dropdown-title">ACCESSIBILITY &amp; AUDIO</div>
                  <label className="a11y-toggle-row">
                    <input
                      type="checkbox"
                      checked={state.reducedMotionOverride}
                      onChange={(e) =>
                        updateState((p) => ({ ...p, reducedMotionOverride: e.target.checked }))
                      }
                    />
                    <span>Reduced motion mode</span>
                  </label>
                  <label className="a11y-toggle-row">
                    <input
                      type="checkbox"
                      checked={state.animationsPaused}
                      onChange={(e) =>
                        updateState((p) => ({ ...p, animationsPaused: e.target.checked }))
                      }
                    />
                    <span>Pause ambient animations</span>
                  </label>
                  <label className="a11y-toggle-row">
                    <input
                      type="checkbox"
                      checked={state.captionsEnabled}
                      onChange={(e) =>
                        updateState((p) => ({ ...p, captionsEnabled: e.target.checked }))
                      }
                    />
                    <span>Show dialogue captions</span>
                  </label>
                  <label className="a11y-toggle-row">
                    <input
                      type="checkbox"
                      checked={state.voiceEnabled}
                      onChange={(e) =>
                        updateState((p) => ({ ...p, voiceEnabled: e.target.checked }))
                      }
                    />
                    <span>Miss Minutes voice</span>
                  </label>
                  <label className="a11y-volume-row">
                    <span>Volume ({Math.round(state.volume * 100)}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={state.volume}
                      onChange={(e) =>
                        updateState((p) => ({ ...p, volume: Number(e.target.value) }))
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="btn-engraved-sm btn-reset-exp"
                    onClick={() => {
                      resetExperience();
                      setA11yOpen(false);
                    }}
                  >
                    Reset My Experience
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn-clockwork-sm"
              onClick={() => jumpTo('claim-chapter')}
              tabIndex={introOpen ? -1 : undefined}
            >
              <Ticket size={14} aria-hidden="true" />
              <span>Claim My Hour</span>
            </button>
          </nav>

          {/* Mobile Compact Expandable Menu Button */}
          <button
            type="button"
            className="mobile-menu-trigger btn-engraved-sm"
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            tabIndex={introOpen ? -1 : undefined}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            <span>Menu</span>
          </button>
        </div>

        {/* Mobile Expandable Drawer */}
        {mobileMenuOpen && !introOpen && (
          <div className="mobile-nav-drawer">
            <div className="mobile-nav-actions">
              <button
                type="button"
                className="btn-engraved-sm"
                onClick={() => {
                  soundEngine.unlock();
                  updateState((p) => ({ ...p, soundEnabled: !p.soundEnabled }));
                }}
              >
                {state.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                <span>{state.soundEnabled ? 'Sound: On' : 'Sound: Off'}</span>
              </button>
              <button type="button" className="btn-engraved-sm" onClick={onReplayIntro}>
                <RotateCcw size={14} /> <span>Replay intro</span>
              </button>
              <button
                type="button"
                className="btn-engraved-sm"
                onClick={() =>
                  updateState((p) => ({
                    ...p,
                    reducedMotionOverride: !p.reducedMotionOverride,
                  }))
                }
              >
                <Accessibility size={14} />{' '}
                <span>{state.reducedMotionOverride ? 'Motion: Reduced' : 'Reduce Motion'}</span>
              </button>
              <button type="button" className="btn-clockwork-sm" onClick={() => jumpTo('claim-chapter')}>
                Claim My Hour
              </button>
            </div>
            <div className="mobile-chapters-grid">
              {CHAPTER_LINKS.map((ch) => (
                <button key={ch.id} type="button" className="mobile-ch-chip" onClick={() => jumpTo(ch.id)}>
                  {ch.num} · {ch.title}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Desktop Vertical Scroll Progress (+00:00 -> +60:00) */}
      {!introOpen && (
        <aside className="vertical-time-progress" aria-label={`Extra hour scroll progress: ${formattedExtraTime}`}>
          <span className="vtp-endpoint">+00:00</span>
          <div className="vtp-track">
            <div className="vtp-fill" style={{ height: `${(scrollMin / 60) * 100}%` }} />
          </div>
          <span className="vtp-current">{formattedExtraTime}</span>
          <span className="vtp-endpoint">+60:00</span>
        </aside>
      )}
    </>
  );
}
