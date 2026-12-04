import { useState } from 'react';
import { MessageCircle, EyeOff, Eye, X } from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import { ASK_MISS_MINUTES_FAQ, AskFaqItem } from '../../data/dialogue';
import { MissMinutesFallback } from './MissMinutesFallback';
import { soundEngine } from '../audio/soundEngine';

export function AskMissMinutesWidget() {
  const { state, updateState } = useExperience();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedFaq, setSelectedFaq] = useState<AskFaqItem>(ASK_MISS_MINUTES_FAQ[0]);

  if (state.guideHidden) {
    return (
      <div className="ask-guide-dock">
        <button
          type="button"
          className="btn-engraved-sm"
          onClick={() => updateState((p) => ({ ...p, guideHidden: false }))}
        >
          <Eye size={14} aria-hidden="true" />
          <span>Show Guide</span>
        </button>
      </div>
    );
  }

  return (
    <aside className="ask-guide-dock" aria-label="Ask Miss Minutes Guide">
      {drawerOpen && (
        <div className="ask-guide-popover">
          <div className="ask-popover-head">
            <div className="ask-head-brand">
              <div className="ask-avatar" aria-hidden="true">
                <MissMinutesFallback animationState="Speaking" compact crtMonitor />
              </div>
              <strong>Ask Miss Minutes</strong>
            </div>
            <button
              type="button"
              className="btn-icon-only"
              aria-label="Close guide questions"
              onClick={() => setDrawerOpen(false)}
            >
              <X size={15} />
            </button>
          </div>

          <div className="ask-answer-box" role="status" aria-live="polite">
            <strong>{selectedFaq.question}</strong>
            <p>“{selectedFaq.answer}”</p>
          </div>

          <div className="ask-questions-list">
            {ASK_MISS_MINUTES_FAQ.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ask-q-btn ${selectedFaq.id === item.id ? 'is-selected' : ''}`}
                onClick={() => {
                  setSelectedFaq(item);
                  if (state.soundEnabled && state.voiceEnabled) {
                    void soundEngine.speakLine(item.answer, { voiced: true });
                  }
                }}
              >
                {item.question}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="ask-dock-buttons">
        <button
          type="button"
          className="btn-clockwork-sm"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen((v) => !v)}
        >
          <MessageCircle size={14} aria-hidden="true" />
          <span>Ask Miss Minutes</span>
        </button>

        <button
          type="button"
          className="btn-engraved-sm"
          aria-label="Hide Guide"
          onClick={() => {
            setDrawerOpen(false);
            updateState((p) => ({ ...p, guideHidden: true }));
          }}
        >
          <EyeOff size={14} aria-hidden="true" />
          <span>Hide Guide</span>
        </button>
      </div>
    </aside>
  );
}
