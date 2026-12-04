import { RotateCcw, Download, Accessibility, Trash2 } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { GOODBYE_DIALOGUE } from '../../../data/dialogue';
import { teamConfig } from '../../../config/team';
import { exportTicketPng } from '../../ticket/TicketRenderer';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';

interface FooterGoodbyeProps {
  onReplayIntro: () => void;
}

export function FooterGoodbyeSection({ onReplayIntro }: FooterGoodbyeProps) {
  const { state, updateState, resetExperience } = useExperience();

  return (
    <footer className="goodbye-footer">
      <div className="container">
        <div className="goodbye-stage-panel">
          <div className="goodbye-visual-column">
            <div className="goodbye-closing-cabinet interactive-3d-surface" aria-hidden="true">
              <div className="goodbye-clock-flip">23:59:59 → 00:00</div>
              <div className="goodbye-portal-ring">
                <MissMinutesFallback animationState="Waving goodbye" crtMonitor className="goodbye-mm-svg" />
              </div>
            </div>
          </div>

          <div className="goodbye-copy-column">
            <div className="miss-minutes-speech-card">
              <div>
                <span className="mm-speech-tag">MISS MINUTES · UNTIL TOMORROW</span>
                {GOODBYE_DIALOGUE.lines.map((line, idx) => (
                  <p key={idx}>“{line}”</p>
                ))}
              </div>
            </div>

            <h2 className="goodbye-headline">
              TIME ISN&apos;T JUST SOMETHING YOU HAVE.
              <span className="headline-accent-line">IT&apos;S SOMETHING YOU BECOME.</span>
            </h2>
            <p className="goodbye-cta-tag">MAKE ROOM FOR WHAT MATTERS.</p>

            <div className="goodbye-actions-row">
              <button type="button" className="btn-clockwork" onClick={onReplayIntro}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>Replay Experience</span>
              </button>

              {state.generatedTicket && (
                <button
                  type="button"
                  className="btn-brass-engraved"
                  onClick={() => exportTicketPng(state.generatedTicket!)}
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Download Ticket</span>
                </button>
              )}

              <button
                type="button"
                className="btn-brass-engraved"
                onClick={() =>
                  updateState((p) => ({
                    ...p,
                    reducedMotionOverride: !p.reducedMotionOverride,
                  }))
                }
              >
                <Accessibility size={16} aria-hidden="true" />
                <span>
                  {state.reducedMotionOverride ? 'Standard Motion' : 'Reduced Motion'}
                </span>
              </button>

              <button type="button" className="btn-engraved-sm" onClick={resetExperience}>
                <Trash2 size={14} aria-hidden="true" />
                <span>Reset Experience</span>
              </button>
            </div>
          </div>
        </div>

        <div className="footer-bottom-ledger">
          <div className="footer-disclaimer">
            <strong>THE 25TH HOUR</strong> is a fictional interactive design experience created for{' '}
            {teamConfig.eventName} at {teamConfig.collegeName}. Original procedural 3D character,
            custom SVG fallbacks, Web Audio synthesizer, Three.js / React Three Fiber, GSAP, and
            Lucide icons.
          </div>

          <div className="footer-team-credits" aria-label="Team submission details">
            <p>
              <span>Team:</span> <strong>{teamConfig.teamName}</strong>
            </p>
            <p>
              <span>Participants:</span>{' '}
              <span>{teamConfig.participants.join(', ')}</span>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
