import { useState } from 'react';
import { Lock, Edit3, Download, Trash2 } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { soundEngine } from '../../audio/soundEngine';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';
import { triggerMissMinutesProtocolAlert } from '../../character/MissMinutesEdgeCameo';

const LETTER_PROMPTS = [
  "I've always wanted to...",
  'I wish I spent more time with...',
  'Tomorrow, I want to begin...',
  'The thing I’ve been putting off is...',
];

export function TimeCapsuleSection() {
  const { state, updateState } = useExperience();
  const [errorMsg, setErrorMsg] = useState('');
  const [justSealed, setJustSealed] = useState(false);

  const capsule = state.timeCapsule;

  const handleSeal = () => {
    if (!capsule.message.trim()) {
      setErrorMsg('Write a personal promise on the page before sealing your capsule.');
      triggerMissMinutesProtocolAlert('empty-field');
      return;
    }
    setErrorMsg('');
    soundEngine.playSfx('paper', state.soundEnabled);
    window.setTimeout(() => soundEngine.playSfx('stamp', state.soundEnabled), 240);
    setJustSealed(true);
    updateState((prev) => ({
      ...prev,
      timeCapsule: {
        message: prev.timeCapsule.message,
        sealedAtIso: new Date().toISOString(),
        isSealed: true,
      },
    }));
  };

  const handleEdit = () => {
    setJustSealed(false);
    updateState((prev) => ({
      ...prev,
      timeCapsule: {
        ...prev.timeCapsule,
        isSealed: false,
      },
    }));
  };

  const handleExport = () => {
    const content = `THE 25TH HOUR — LETTER TO TOMORROW\nSealed: ${
      capsule.sealedAtIso || new Date().toISOString()
    }\n\nDEAR TOMORROW,\n${capsule.message}\n\n(Saved locally in your browser Time Capsule.)\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'letter-to-tomorrow.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = () => {
    setJustSealed(false);
    setErrorMsg('');
    updateState((prev) => ({
      ...prev,
      timeCapsule: { message: '', sealedAtIso: null, isSealed: false },
    }));
  };

  return (
    <section
      id="letter-chapter"
      className="workshop-chapter-section letter-chapter"
      aria-labelledby="letter-chapter-heading"
    >
      <div className="container">
        <div className="letter-paper-desk interactive-3d-surface">
          <div className="letter-head-row">
            <div>
              <span className="chapter-eyebrow">CHAPTER TEN · LETTER TO TOMORROW</span>
              <h2 id="letter-chapter-heading" className="chapter-headline">
                DEAR TOMORROW...
              </h2>
              <p className="chapter-body">
                What is one thing you promise to finally make time for? Saved strictly locally in your browser—no emails or reminders sent.
              </p>
            </div>
            <div className="letter-silent-watcher" aria-hidden="true">
              <MissMinutesFallback animationState="Idle" compact crtMonitor />
            </div>
          </div>

          {!capsule.isSealed ? (
            <div className="letter-compose-area">
              <div className="letter-prompts-row" role="group" aria-label="Optional writing prompts">
                {LETTER_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className="prompt-chip-btn"
                    onClick={() => {
                      setErrorMsg('');
                      updateState((prev) => ({
                        ...prev,
                        timeCapsule: {
                          ...prev.timeCapsule,
                          message: prev.timeCapsule.message
                            ? `${prev.timeCapsule.message.trim()} ${p} `
                            : `${p} `,
                        },
                      }));
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>

              <label htmlFor="dear-tomorrow-textarea" className="letter-field-label">
                Dear Tomorrow,
              </label>
              <textarea
                id="dear-tomorrow-textarea"
                rows={5}
                maxLength={400}
                value={capsule.message}
                onChange={(e) => {
                  setErrorMsg('');
                  soundEngine.playSfx('typewriter', state.soundEnabled);
                  updateState((prev) => ({
                    ...prev,
                    timeCapsule: {
                      ...prev.timeCapsule,
                      message: e.target.value,
                    },
                  }));
                }}
                placeholder="Tonight between 24:00 and 25:00, I finally promise myself time to…"
                className="cream-paper-textarea"
              />

              {errorMsg && (
                <p className="validation-alert" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="letter-actions-bar">
                <button type="button" className="btn-clockwork" onClick={handleSeal}>
                  <Lock size={16} aria-hidden="true" />
                  <span>SEAL MY PROMISE</span>
                </button>
                <span className="char-counter">{capsule.message.length} / 400</span>
              </div>
            </div>
          ) : (
            <div className={`sealed-envelope-card interactive-3d-surface ${justSealed ? 'is-just-sealed' : ''}`} role="status">
              <div className="wax-seal-stamp" aria-hidden="true">
                <span>25</span>
              </div>
              <div className="envelope-details">
                <div className="envelope-stamp-date">
                  DATE STAMP · {capsule.sealedAtIso?.slice(0, 10) || '24:00'} · COMPARTMENT SEALED
                </div>
                <p className="envelope-preview-msg">“{capsule.message}”</p>
                <div className="envelope-controls">
                  <button type="button" className="btn-engraved-sm" onClick={handleEdit}>
                    <Edit3 size={14} /> <span>Retrieve &amp; Edit</span>
                  </button>
                  <button type="button" className="btn-engraved-sm" onClick={handleExport}>
                    <Download size={14} /> <span>Export .txt</span>
                  </button>
                  <button type="button" className="btn-engraved-sm" onClick={handleDelete}>
                    <Trash2 size={14} /> <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
