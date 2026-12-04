import { useState } from 'react';
import { Plus, Minus, RotateCcw, Sparkles, Scale, BookmarkCheck } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import {
  ARCHITECT_CATEGORIES,
  DEFAULT_ARCHITECT_ALLOCATIONS,
} from '../../../data/architectData';
import { ARCHITECT_COMPLETE_DIALOGUE } from '../../../data/dialogue';
import { PERSONALITY_PROFILES } from '../../../data/quizData';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';
import { soundEngine } from '../../audio/soundEngine';

export function TimeArchitectSection() {
  const { state, updateState } = useExperience();
  const [savedBanner, setSavedBanner] = useState('');
  const [customCategoryLabel, setCustomCategoryLabel] = useState('Custom activity');

  const allocs = state.timeAllocation;
  const totalAssigned = Object.values(allocs).reduce((sum, n) => sum + Number(n || 0), 0);
  const remaining = Math.max(0, 60 - totalAssigned);

  const setCategoryMinutes = (catName: string, desired: number) => {
    const current = allocs[catName] ?? 0;
    const clamped = Math.max(0, Math.min(current + remaining, desired));
    setSavedBanner('');
    updateState((prev) => ({
      ...prev,
      timeAllocation: {
        ...prev.timeAllocation,
        [catName]: clamped,
      },
    }));
  };

  const handleReset = () => {
    const zeroed: Record<string, number> = {};
    ARCHITECT_CATEGORIES.forEach((c) => {
      zeroed[c.name] = 0;
    });
    setSavedBanner('');
    updateState((p) => ({ ...p, timeAllocation: zeroed }));
  };

  const handleAutoBalance = () => {
    soundEngine.playSfx('gear', state.soundEnabled);
    setSavedBanner('');
    updateState((p) => ({
      ...p,
      timeAllocation: { ...DEFAULT_ARCHITECT_ALLOCATIONS },
    }));
  };

  const handlePersonalitySuggest = () => {
    if (!state.timePersonality) return;
    soundEngine.playSfx('gear', state.soundEnabled);
    const profile = PERSONALITY_PROFILES[state.timePersonality];
    const next: Record<string, number> = {};
    ARCHITECT_CATEGORIES.forEach((c) => {
      next[c.name] = profile.recommendedAllocations[c.name] ?? 0;
    });
    setSavedBanner('');
    updateState((p) => ({ ...p, timeAllocation: next }));
  };

  const handleSaveAllocation = () => {
    soundEngine.playSfx('stamp', state.soundEnabled);
    setSavedBanner(`Saved ${totalAssigned}/60 minutes to your Time Capsule locally.`);
  };

  // Build conic gradient segments
  let pctCursor = 0;
  const stops: string[] = [];
  ARCHITECT_CATEGORIES.forEach((cat) => {
    const mins = allocs[cat.name] ?? 0;
    const pct = (mins / 60) * 100;
    if (pct > 0) {
      stops.push(`${cat.color} ${pctCursor.toFixed(1)}% ${(pctCursor + pct).toFixed(1)}%`);
      pctCursor += pct;
    }
  });
  if (pctCursor < 100) {
    stops.push(`rgba(9, 28, 23, 0.9) ${pctCursor.toFixed(1)}% 100%`);
  }

  return (
    <section
      id="architect-chapter"
      className="workshop-chapter-section architect-chapter"
      aria-labelledby="architect-chapter-heading"
    >
      <div className="container">
        <div className="chapter-header-center">
          <span className="chapter-eyebrow">CHAPTER EIGHT · THE 60-MINUTE TIME ARCHITECT</span>
          <h2 id="architect-chapter-heading" className="chapter-headline">
            Design Every Extra Minute
          </h2>
          <p className="chapter-body">
            Distribute up to sixty unregistered minutes using sliders, numeric steppers, or quick chips.
          </p>
        </div>

        <div className="architect-workbench-grid">
          <div className="architect-dial-column">
            <div
              className={`architect-dial-ring interactive-3d-surface ${totalAssigned === 60 ? 'is-complete-60' : ''}`}
              style={{
                background: `conic-gradient(${stops.join(', ')})`,
                ['--dial-spin' as string]: `${Math.round((totalAssigned / 60) * 180)}deg`,
              }}
              aria-label={`60-minute clock dial: ${totalAssigned} of 60 minutes allocated`}
            >
              <div className="architect-dial-center">
                <strong className="dial-big-mins">{totalAssigned}</strong>
                <span className="dial-sub-unit">/ 60 MIN</span>
                <span className="dial-rem-label">{remaining}m left</span>
              </div>
            </div>

            <div className="architect-toolbar">
              <button type="button" className="btn-engraved-sm" onClick={handleReset}>
                <RotateCcw size={14} /> <span>Reset</span>
              </button>
              <button type="button" className="btn-engraved-sm" onClick={handleAutoBalance}>
                <Scale size={14} /> <span>Auto-balance</span>
              </button>
              {state.timePersonality && (
                <button type="button" className="btn-engraved-sm" onClick={handlePersonalitySuggest}>
                  <Sparkles size={14} /> <span>Match Personality</span>
                </button>
              )}
              <button type="button" className="btn-clockwork-sm" onClick={handleSaveAllocation}>
                <BookmarkCheck size={14} /> <span>Save My Hour</span>
              </button>
            </div>

            {savedBanner && (
              <div className="inline-status-banner" role="status">
                {savedBanner}
              </div>
            )}

            {totalAssigned === 60 && (
              <div className="miss-minutes-speech-card is-celebrating" role="status">
                <div className="mm-mini-avatar" aria-hidden="true">
                  <MissMinutesFallback animationState="Celebrating" compact />
                </div>
                <div>
                  <span className="mm-speech-tag">60/60 CELEBRATION</span>
                  <p>“{ARCHITECT_COMPLETE_DIALOGUE.lines[0]}”</p>
                </div>
              </div>
            )}
          </div>

          <div className="architect-sliders-column">
            {ARCHITECT_CATEGORIES.map((cat) => {
              const mins = allocs[cat.name] ?? 0;
              const labelText = cat.name === 'Custom activity' ? customCategoryLabel : cat.name;
              return (
                <div key={cat.name} className="architect-cat-row">
                  <div className="cat-row-header">
                    <div className="cat-name-wrap">
                      <span className="cat-dot" style={{ backgroundColor: cat.color }} aria-hidden="true" />
                      {cat.name === 'Custom activity' ? (
                        <input
                          type="text"
                          aria-label="Custom activity name"
                          maxLength={32}
                          value={customCategoryLabel}
                          onChange={(e) => setCustomCategoryLabel(e.target.value)}
                          className="custom-cat-inline-input"
                        />
                      ) : (
                        <label htmlFor={`arch-${cat.name}`} className="cat-label">
                          {labelText}
                        </label>
                      )}
                      <span className="cat-hint">{cat.hint}</span>
                    </div>

                    <div className="cat-stepper-group">
                      <button
                        type="button"
                        className="stepper-circle"
                        aria-label={`Subtract 5 minutes from ${cat.name}`}
                        disabled={mins <= 0}
                        onClick={() => setCategoryMinutes(cat.name, mins - 5)}
                      >
                        <Minus size={13} />
                      </button>
                      <span className="cat-min-val">{mins}m</span>
                      <button
                        type="button"
                        className="stepper-circle"
                        aria-label={`Add 5 minutes to ${cat.name}`}
                        disabled={remaining <= 0}
                        onClick={() => setCategoryMinutes(cat.name, mins + 5)}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                  <input
                    id={`arch-${cat.name}`}
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={mins}
                    onChange={(e) => setCategoryMinutes(cat.name, Number(e.target.value))}
                    className="brass-range-input"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
