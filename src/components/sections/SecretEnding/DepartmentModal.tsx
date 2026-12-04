import { X, Download, Sparkles } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { SECRET_DIALOGUE } from '../../../data/dialogue';
import { exportHonoraryBadgePng } from '../../ticket/TicketRenderer';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';

export function DepartmentModal() {
  const { secretModalOpen, setSecretModalOpen } = useExperience();

  if (!secretModalOpen) return null;

  return (
    <div
      className="secret-vault-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="department-secret-title"
    >
      <div className="secret-vault-dialog interactive-3d-surface">
        <button
          type="button"
          className="secret-close-x"
          aria-label="Close The Department of Forgotten Tomorrows"
          onClick={() => setSecretModalOpen(false)}
        >
          <X size={18} />
        </button>

        <div className="secret-vault-art">
          <div className="secret-glow-clock" aria-hidden="true">
            <span>25</span>
          </div>
          <MissMinutesFallback animationState="Celebrating" className="secret-mm-svg" />
        </div>

        <div className="secret-vault-copy">
          <div className="hero-clock-pill">
            <Sparkles size={13} aria-hidden="true" />
            <span>5 / 5 FRAGMENTS RESTORED</span>
          </div>
          <h2 id="department-secret-title" className="chapter-headline">
            THE DEPARTMENT OF FORGOTTEN TOMORROWS
          </h2>
          <p className="secret-whisper">
            <strong>Miss Minutes whispers:</strong> “{SECRET_DIALOGUE.lines[0]}”
          </p>
          <blockquote className="secret-epilogue-quote">
            THE MOST VALUABLE TIME ISN&apos;T THE TIME YOU FIND.
            <span>IT&apos;S THE TIME YOU CHOOSE TO MAKE.</span>
          </blockquote>

          <div className="secret-vault-actions">
            <button
              type="button"
              className="btn-clockwork"
              onClick={exportHonoraryBadgePng}
            >
              <Download size={16} aria-hidden="true" />
              <span>Download Honorary Timekeeper Badge</span>
            </button>
            <button
              type="button"
              className="btn-brass-engraved"
              onClick={() => setSecretModalOpen(false)}
            >
              Return to Workshop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
