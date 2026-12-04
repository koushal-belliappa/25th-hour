import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { ARCHITECT_CATEGORIES } from '../../../data/architectData';
import { SIMULATOR_DIALOGUE } from '../../../data/dialogue';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';
import { soundEngine } from '../../audio/soundEngine';

const HORIZONS = [
  { id: 'day', label: '1 Day', days: 1 },
  { id: 'week', label: '1 Week', days: 7 },
  { id: 'month', label: '30 Days', days: 30 },
  { id: 'year', label: '365 Days (1 Yr)', days: 365 },
  { id: 'five', label: '5 Years', days: 1825 },
  { id: 'ten', label: '10 Years', days: 3650 },
] as const;

export function FutureSimulatorSection() {
  const { state, collectFragment } = useExperience();
  const [horizonIdx, setHorizonIdx] = useState<number>(3); // Default 365 Days

  const horizon = HORIZONS[horizonIdx] ?? HORIZONS[3];
  const activeAllocations = ARCHITECT_CATEGORIES.filter(
    (c) => (state.timeAllocation[c.name] ?? 0) > 0
  );
  const totalAllocatedMins = activeAllocations.reduce(
    (s, c) => s + (state.timeAllocation[c.name] ?? 0),
    0
  );
  const totalCompoundedHours = ((totalAllocatedMins / 60) * horizon.days).toFixed(1);
  const hasFrag = state.collectedFragments.includes('frag-simulator');

  return (
    <section
      id="future-simulator-chapter"
      className="workshop-chapter-section simulator-chapter"
      aria-labelledby="simulator-chapter-heading"
    >
      <div className="container">
        <div className="chapter-header-center">
          <span className="chapter-eyebrow">CHAPTER NINE · YOUR FUTURE IN EXTRA HOURS</span>
          <h2 id="future-simulator-heading" className="chapter-headline">
            <span id="simulator-chapter-heading">ONE HOUR IS SMALL.</span>
            <span className="headline-accent-line">WHAT IT CAN BECOME ISN&apos;T.</span>
          </h2>
        </div>

        {/* Timeline Selector */}
        <div className="horizon-selector-bar">
          <div className="horizon-pills" role="tablist" aria-label="Future simulation timeframe">
            {HORIZONS.map((h, idx) => (
              <button
                key={h.id}
                type="button"
                role="tab"
                aria-selected={idx === horizonIdx}
                className={`scenario-pill-btn ${idx === horizonIdx ? 'is-selected' : ''}`}
                onClick={() => setHorizonIdx(idx)}
              >
                {h.label} ({h.days.toLocaleString()}h max)
              </button>
            ))}
          </div>

          <label className="horizon-slider-label">
            <span>Timeline Slider: {horizon.label}</span>
            <input
              type="range"
              min={0}
              max={HORIZONS.length - 1}
              value={horizonIdx}
              onChange={(e) => setHorizonIdx(Number(e.target.value))}
              className="brass-range-input"
            />
          </label>
        </div>

        {/* Dynamic Milestone Output */}
        <div
          className="simulator-hero-banner interactive-3d-surface"
          style={{ ['--sim-ring-scale' as string]: `${(1 + horizonIdx * 0.032).toFixed(3)}` }}
          aria-live="polite"
        >
          <div className="sim-ring-visual">
            <strong>{Number(totalCompoundedHours).toLocaleString()}</strong>
            <span>EXTRA HOURS</span>
          </div>
          <div className="sim-banner-details">
            <p className="sim-lead-stat">
              Over <strong>{horizon.label}</strong> ({horizon.days.toLocaleString()} nights), your current Time Architect allocation creates{' '}
              <strong>{Number(totalCompoundedHours).toLocaleString()} extra hours</strong>—possibilities earned purely between midnight and tomorrow.
            </p>
            <p className="sim-disclaimer">
              These figures illustrate cumulative time possibilities, not guaranteed outcomes.
            </p>
          </div>
        </div>

        {/* Activity Breakdown Cards */}
        <div className="sim-breakdown-grid">
          {activeAllocations.map((cat) => {
            const mins = state.timeAllocation[cat.name] ?? 0;
            const hrs = (mins / 60) * horizon.days;
            const milestones = Math.max(1, Math.floor(hrs / cat.hoursPerUnit));
            return (
              <article key={cat.name} className="sim-activity-card interactive-3d-surface">
                <div className="sim-card-top">
                  <span className="cat-dot" style={{ backgroundColor: cat.color }} aria-hidden="true" />
                  <strong>{cat.name}</strong>
                  <span className="sim-mins-badge">{mins}m / night</span>
                </div>
                <div className="sim-card-hours">{hrs.toFixed(1)} hrs</div>
                <p className="sim-card-milestone">
                  Possible room for ~{milestones.toLocaleString()} {cat.unitLabel}
                </p>
              </article>
            );
          })}
        </div>

        <div className="simulator-footer-row">
          <div className="miss-minutes-speech-card">
            <div className="mm-mini-avatar" aria-hidden="true">
              <MissMinutesFallback animationState="Idle" compact />
            </div>
            <div>
              <span className="mm-speech-tag">MISS MINUTES</span>
              <p>“{SIMULATOR_DIALOGUE.lines[0]}”</p>
            </div>
          </div>

          {!hasFrag ? (
            <button
              type="button"
              className="fragment-hotspot"
              onClick={() => {
                soundEngine.playSfx('fragment', state.soundEnabled);
                collectFragment('frag-simulator');
              }}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>Collect Shard V · Horizon</span>
            </button>
          ) : (
            <span className="fragment-collected-badge">✦ Fragment V Found</span>
          )}
        </div>
      </div>
    </section>
  );
}
