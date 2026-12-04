import { useState } from 'react';
import { Clock, Sparkles } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { MIRROR_SCENARIOS } from '../../../data/mirrorScenarios';
import { soundEngine } from '../../audio/soundEngine';

export function TimeMirrorSection() {
  const { state, collectFragment } = useExperience();
  const [scenarioId, setScenarioId] = useState<string>(MIRROR_SCENARIOS[0].id);
  const [dividerPct, setDividerPct] = useState<number>(50);

  const scenario =
    MIRROR_SCENARIOS.find((s) => s.id === scenarioId) ?? MIRROR_SCENARIOS[0];
  const hasFrag = state.collectedFragments.includes('frag-mirror');

  const handleMove = (val: number) => {
    setDividerPct(val);
    soundEngine.setMirrorWarmth((100 - val) / 100);
  };

  return (
    <section
      id="time-mirror-chapter"
      className="workshop-chapter-section mirror-chapter"
      aria-labelledby="time-mirror-heading"
    >
      <div className="container">
        <div className="chapter-header-center">
          <span className="chapter-eyebrow">CHAPTER FIVE · THE TIME MIRROR</span>
          <h2 id="time-mirror-heading" className="chapter-headline">
            SAME LIFE.
            <span className="headline-accent-line">ONE EXTRA POSSIBILITY.</span>
          </h2>
        </div>

        {/* Selectable Scenarios */}
        <div className="scenario-pills-row" role="tablist" aria-label="Life scenarios">
          {MIRROR_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              role="tab"
              aria-selected={sc.id === scenario.id}
              className={`scenario-pill-btn ${sc.id === scenario.id ? 'is-selected' : ''}`}
              onClick={() => setScenarioId(sc.id)}
            >
              {sc.label}
            </button>
          ))}
        </div>

        {/* Split Comparison Frame */}
        <div
          className="mirror-split-stage interactive-3d-surface"
          style={{
            ['--mirror-warmth' as string]: `${((100 - dividerPct) / 100).toFixed(2)}`,
            ['--mirror-tilt-y' as string]: `${(((dividerPct - 50) / 50) * -4.2).toFixed(2)}deg`,
          }}
        >
          {/* RIGHT: 25-Hour Day */}
          <div className="mirror-reality reality-25">
            <div className="reality-header">
              <span className="reality-tag tag-gold">25-HOUR DAY · 24:00 → 25:00</span>
              <span className="reality-clock-badge">25:00</span>
            </div>
            <h3>{scenario.twentyFiveTitle}</h3>
            <ul className="reality-timeline">
              {scenario.twentyFiveTimeline.map((item, idx) => (
                <li key={idx}>
                  <span className="r-time">{item.time}</span>
                  <span>{item.event}</span>
                </li>
              ))}
            </ul>
            <p className="reality-summary">{scenario.twentyFiveOutcome}</p>
          </div>

          {/* LEFT: Traditional 24-Hour Day */}
          <div
            className="mirror-reality reality-24"
            style={{ clipPath: `inset(0 ${100 - dividerPct}% 0 0)` }}
          >
            <div className="reality-header">
              <span className="reality-tag tag-cool">
                <Clock size={13} aria-hidden="true" /> TRADITIONAL 24-HOUR DAY
              </span>
              <span className="reality-clock-badge">23:59</span>
            </div>
            <h3>{scenario.twentyFourTitle}</h3>
            <ul className="reality-timeline">
              {scenario.twentyFourTimeline.map((item, idx) => (
                <li key={idx}>
                  <span className="r-time">{item.time}</span>
                  <span>{item.event}</span>
                </li>
              ))}
            </ul>
            <p className="reality-summary">{scenario.twentyFourOutcome}</p>
          </div>

          {/* Draggable Divider Line */}
          <div className="mirror-divider-rail" style={{ left: `${dividerPct}%` }} aria-hidden="true">
            <span className="mirror-handle-disc">⇄</span>
          </div>
        </div>

        <div className="mirror-controls-bar">
          <label htmlFor="mirror-divider-slider" className="mirror-range-label">
            Move comparison divider ({dividerPct}%)
          </label>
          <input
            id="mirror-divider-slider"
            type="range"
            min={10}
            max={90}
            value={dividerPct}
            onChange={(e) => handleMove(Number(e.target.value))}
            className="brass-range-input"
          />

          {!hasFrag ? (
            <button
              type="button"
              className="fragment-hotspot"
              onClick={() => {
                soundEngine.playSfx('fragment', state.soundEnabled);
                collectFragment('frag-mirror');
              }}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>Collect Shard III · Mirror</span>
            </button>
          ) : (
            <span className="fragment-collected-badge">✦ Fragment III Found</span>
          )}
        </div>
      </div>
    </section>
  );
}
