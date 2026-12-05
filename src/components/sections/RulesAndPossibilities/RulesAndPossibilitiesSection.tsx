import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  AlertTriangle,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { useNearViewport } from '../../../hooks/useViewportHooks';
import {
  CALCULATOR_ACTIVITIES,
  CALCULATOR_REACTION_FULL_HOUR,
  GOLDEN_TEMPORAL_RULES,
  POSSIBILITIES_CATEGORIES,
  RULES_INTRO_HEADER,
} from '../../../data/rulesAndPossibilities';
import { MissMinutes3D, MissMinutesProp } from '../../../scenes/MissMinutes/MissMinutes3D';
import { MissMinutesFallback, RuleCornerHologram } from '../../character/MissMinutesFallback';
import { WebGLErrorBoundary } from '../../ui/WebGLErrorBoundary';
import { soundEngine } from '../../audio/soundEngine';
import { getPreferredCanvasDpr } from '../../../utils/webgl';

function formatHours(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function HologramInspectorCanvas({
  stern,
  prop = 'none',
  reducedMotion,
  waving = false,
}: {
  stern?: boolean;
  prop?: MissMinutesProp;
  reducedMotion: boolean;
  waving?: boolean;
}) {
  return (
    <Canvas
      dpr={getPreferredCanvasDpr()}
      camera={{ position: [0, 0.25, 3.25], fov: 40 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.62} color="#ffe5b4" />
      <spotLight position={[2, 4, 4]} intensity={32} angle={0.6} penumbra={0.75} color="#ffb703" />
      <pointLight position={[0, 0.2, 2.2]} intensity={6.5} color="#ff9e00" />
      <MissMinutes3D
        animationState={stern ? 'Pointing' : waving ? 'Waving' : 'Idle'}
        displayMode="hologram"
        stern={stern}
        prop={prop}
        trackCursor
        reducedMotion={reducedMotion}
        position={[0, -0.92, 0]}
        rotation={[0, 0.08, 0]}
        scale={0.95}
      />
    </Canvas>
  );
}

export function RulesAndPossibilitiesSection({ webglSupported }: { webglSupported: boolean }) {
  const { state, effectiveReducedMotion } = useExperience();

  // Part 1: Golden Temporal Rules hover/click state
  const [hoveredRuleId, setHoveredRuleId] = useState<string | null>(null);
  const [selectedRuleId, setSelectedRuleId] = useState<string | null>(null);

  // Part 2: Possibilities 4-tab switcher & 3D carousel index
  const [possibilityIdx, setPossibilityIdx] = useState<number>(0);

  // Part 3: 25th Hour Calculator state (default = 60 min/day -> 7 / 30 / 365 Extra Hours)
  const [calcActivityId, setCalcActivityId] = useState<string>(CALCULATOR_ACTIVITIES[0].id);
  const [dailyMinutes, setDailyMinutes] = useState<number>(60);

  const rulesStageRef = useRef<HTMLDivElement>(null);
  const possStageRef = useRef<HTMLDivElement>(null);
  const rulesNearViewport = useNearViewport(rulesStageRef, '260px');
  const possNearViewport = useNearViewport(possStageRef, '260px');

  const activeRuleId = hoveredRuleId ?? selectedRuleId;
  const activeRule =
    GOLDEN_TEMPORAL_RULES.find((r) => r.id === activeRuleId) ?? null;
  const isSternRuleMode = activeRule !== null;

  const activePossibility =
    POSSIBILITIES_CATEGORIES[possibilityIdx] ?? POSSIBILITIES_CATEGORIES[0];

  const activeCalcActivity =
    CALCULATOR_ACTIVITIES.find((a) => a.id === calcActivityId) ?? CALCULATOR_ACTIVITIES[0];

  const hourFactor = dailyMinutes / 60;
  const weekHours = hourFactor * 7;
  const monthHours = hourFactor * 30;
  const yearHours = hourFactor * 365;
  const extraDaysPerYear = (yearHours / 24).toFixed(1);

  const calcReactionText =
    dailyMinutes === 60
      ? CALCULATOR_REACTION_FULL_HOUR
      : `${formatHours(yearHours)} extra hours a year dedicated to ${activeCalcActivity.label}! That's ${extraDaysPerYear} full bonus days added between 24:00 and 25:00!`;

  const cyclePossibility = (delta: number) => {
    soundEngine.playSfx('tick', state.soundEnabled);
    setPossibilityIdx(
      (prev) => (prev + delta + POSSIBILITIES_CATEGORIES.length) % POSSIBILITIES_CATEGORIES.length
    );
  };

  return (
    <section
      id="rules-possibilities-chapter"
      className="workshop-chapter-section rules-possibilities-chapter"
      aria-labelledby="rules-chapter-heading"
    >
      <div className="container">
        {/* ================================================================
            PART 1: THE 5 GOLDEN TEMPORAL RULES (GLASSMORPHIC DOSSIERS)
            ================================================================ */}
        <div className="chapter-header-center">
          <span className="chapter-eyebrow">
            TVA DIRECTIVE · TEMPORAL COMPLIANCE &amp; POSSIBILITIES
          </span>
          <h2 id="rules-chapter-heading" className="chapter-headline">
            THE RULES &amp; REGULATIONS
            <span className="headline-accent-line">OF THE 25TH HOUR</span>
          </h2>
        </div>

        {/* Miss Minutes Intro Speech Header + Reactive Stern Hologram */}
        <div className="rules-briefing-grid" ref={rulesStageRef}>
          <div className="rules-holo-booth glass-rule-card interactive-3d-surface">
            <div className="rules-holo-canvas-box">
              {webglSupported && rulesNearViewport ? (
                <WebGLErrorBoundary
                  fallback={
                    <MissMinutesFallback
                      animationState={isSternRuleMode ? 'Pointing' : 'Waving'}
                      stern={isSternRuleMode}
                      crtMonitor
                      className="rules-fallback-svg"
                    />
                  }
                >
                  <HologramInspectorCanvas
                    stern={isSternRuleMode}
                    waving={!isSternRuleMode}
                    reducedMotion={effectiveReducedMotion}
                  />
                </WebGLErrorBoundary>
              ) : (
                <MissMinutesFallback
                  animationState={isSternRuleMode ? 'Pointing' : 'Waving'}
                  stern={isSternRuleMode}
                  crtMonitor
                  label="Miss Minutes Temporal Compliance Officer"
                  className="rules-fallback-svg"
                />
              )}
            </div>

            <div className="rules-holo-status" aria-live="polite">
              <span className={`stern-status-badge ${isSternRuleMode ? 'is-stern' : ''}`}>
                <ShieldAlert size={14} aria-hidden="true" />
                <span>
                  {isSternRuleMode
                    ? `STERN PROTOCOL CHECK · ${activeRule.number.toUpperCase()}`
                    : 'HOVER OR CLICK ANY RULE FOR CONSEQUENCE BRIEFING'}
                </span>
              </span>
            </div>
          </div>

          <div className="rules-intro-column">
            <div className="miss-minutes-speech-card glass-rule-card rules-intro-speech">
              <div className="mm-mini-avatar" aria-hidden="true">
                <MissMinutesFallback
                  animationState={isSternRuleMode ? 'Pointing' : 'Speaking'}
                  stern={isSternRuleMode}
                  speaking
                  compact
                />
              </div>
              <div>
                <span className="mm-speech-tag">MISS MINUTES · GROUND RULES BRIEFING</span>
                <p className="rules-intro-quote">“{RULES_INTRO_HEADER}”</p>
              </div>
            </div>

            {/* Live Highlighted Consequence Callout when hovering/clicking a rule */}
            <div
              className={`rule-consequence-spotlight glass-rule-card ${isSternRuleMode ? 'is-alert' : ''}`}
              aria-live="polite"
            >
              {activeRule ? (
                <>
                  <div className="consequence-top-row">
                    <span className="consequence-severity-pill">{activeRule.severity}</span>
                    <strong>
                      {activeRule.number}: {activeRule.title}
                    </strong>
                  </div>
                  <p className="consequence-alert-copy">
                    <AlertTriangle size={15} aria-hidden="true" />
                    <span>{activeRule.consequenceAlert}</span>
                  </p>
                  <p className="consequence-note-copy">
                    <strong>Miss Minutes&apos; Note:</strong> “{activeRule.missMinutesNote}”
                  </p>
                </>
              ) : (
                <p className="consequence-idle-copy">
                  Hover or select any of <strong>The 5 Golden Temporal Rules</strong> below—watch Miss Minutes angle her clock-hand eyebrows into a strict V-shape and flag the exact nexus consequence.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 5 Interactive Glassmorphic Dossier Rule Cards */}
        <div
          className="rules-dossier-grid"
          role="region"
          aria-label="The 5 Golden Temporal Rules"
        >
          {GOLDEN_TEMPORAL_RULES.map((rule) => {
            const isHighlighted = activeRuleId === rule.id;
            return (
              <article
                key={rule.id}
                tabIndex={0}
                className={`rule-dossier-card glass-rule-card interactive-3d-surface ${
                  isHighlighted ? 'is-active' : ''
                }`}
                onMouseEnter={() => setHoveredRuleId(rule.id)}
                onMouseLeave={() =>
                  setHoveredRuleId((prev) => (prev === rule.id ? null : prev))
                }
                onFocus={() => setHoveredRuleId(rule.id)}
                onBlur={() =>
                  setHoveredRuleId((prev) => (prev === rule.id ? null : prev))
                }
                onClick={() => {
                  soundEngine.playSfx('tick', state.soundEnabled);
                  setSelectedRuleId((prev) => (prev === rule.id ? null : rule.id));
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    soundEngine.playSfx('tick', state.soundEnabled);
                    setSelectedRuleId((prev) => (prev === rule.id ? null : rule.id));
                  }
                }}
              >
                <RuleCornerHologram
                  animationState={isHighlighted ? 'Pointing' : 'Idle'}
                  stern={isHighlighted}
                />

                <div className="rule-dossier-header">
                  <span className="rule-number-tag">{rule.number}</span>
                  <span className="rule-severity-tag">{rule.severity}</span>
                </div>

                <h3 className="rule-dossier-title">
                  {rule.title} <span className="rule-subtitle">{rule.subtitle}</span>
                </h3>

                <p className="rule-dossier-body">{rule.theRule}</p>

                <div className={`rule-note-box ${isHighlighted ? 'is-highlighted' : ''}`}>
                  <span className="rule-note-label">MISS MINUTES&apos; NOTE</span>
                  <p>“{rule.missMinutesNote}”</p>
                  {isHighlighted && (
                    <p className="rule-consequence-line">{rule.consequenceAlert}</p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* ================================================================
            PART 2: WHAT YOU CAN DO IN YOUR 25TH HOUR (POSSIBILITIES SHOWCASE)
            ================================================================ */}
        <div className="possibilities-showcase-block" ref={possStageRef}>
          <div className="chapter-header-center possibilities-header">
            <span className="chapter-eyebrow">POSSIBILITIES SHOWCASE · PICK YOUR 60 MINUTES</span>
            <h3 className="possibilities-heading">
              WHAT YOU CAN DO IN YOUR 25TH HOUR
            </h3>
            <p className="chapter-body">
              Switch between categories to swap Miss Minutes&apos; 3D TVA props—reading glasses, coffee mug, brass headphones, or artist paintbrush—and preview a sample 24:00 → 25:00 schedule.
            </p>
          </div>

          {/* 4-Tab Interactive Category Switcher + Carousel Prev/Next Controls */}
          <div className="possibilities-controls-bar">
            <button
              type="button"
              className="btn-engraved-sm carousel-nav-btn"
              aria-label="Previous possibility category"
              onClick={() => cyclePossibility(-1)}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>

            <div
              className="possibilities-tablist"
              role="tablist"
              aria-label="25th Hour Possibility Categories"
            >
              {POSSIBILITIES_CATEGORIES.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === possibilityIdx}
                  className={`scenario-pill-btn ${idx === possibilityIdx ? 'is-selected' : ''}`}
                  onClick={() => {
                    soundEngine.playSfx('tick', state.soundEnabled);
                    setPossibilityIdx(idx);
                  }}
                >
                  {cat.tabLabel}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn-engraved-sm carousel-nav-btn"
              aria-label="Next possibility category"
              onClick={() => cyclePossibility(1)}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>

          {/* 3D Carousel Stage + Equipped-Prop Miss Minutes Hologram */}
          <div className="possibilities-stage-grid">
            <div className="possibilities-prop-stage glass-rule-card interactive-3d-surface">
              <div className="prop-stage-badge">{activePossibility.propLabel}</div>
              <div className="possibilities-canvas-box">
                {webglSupported && possNearViewport ? (
                  <WebGLErrorBoundary
                    fallback={
                      <MissMinutesFallback
                        animationState="Waving"
                        prop={activePossibility.prop}
                        crtMonitor
                        className="rules-fallback-svg"
                      />
                    }
                  >
                    <HologramInspectorCanvas
                      prop={activePossibility.prop}
                      waving
                      reducedMotion={effectiveReducedMotion}
                    />
                  </WebGLErrorBoundary>
                ) : (
                  <MissMinutesFallback
                    animationState="Waving"
                    prop={activePossibility.prop}
                    crtMonitor
                    label={`Miss Minutes with ${activePossibility.propLabel}`}
                    className="rules-fallback-svg"
                  />
                )}
              </div>
              <p className="prop-commentary-quote">
                <strong>Miss Minutes:</strong> “{activePossibility.commentary}”
              </p>
            </div>

            {/* Active 3D Carousel Deck & Schedule Preview */}
            <div className="possibilities-carousel-deck" role="tabpanel">
              <div className="possibility-active-card glass-rule-card interactive-3d-surface">
                <div className="possibility-card-top">
                  <span className="rule-number-tag">
                    0{possibilityIdx + 1} / 0{POSSIBILITIES_CATEGORIES.length}
                  </span>
                  <span className="possibility-tagline">{activePossibility.tagline}</span>
                </div>

                <h4>{activePossibility.title}</h4>
                <p className="possibility-what-happens">{activePossibility.whatHappens}</p>

                <div className="possibility-schedule-box">
                  <div className="schedule-box-title">
                    <Clock size={14} aria-hidden="true" />
                    <span>EXAMPLE 25TH HOUR SCHEDULE (24:00 → 25:00)</span>
                  </div>
                  <ul className="possibility-schedule-list">
                    {activePossibility.exampleSchedule.map((slot) => (
                      <li key={slot.time}>
                        <span className="schedule-slot-time">{slot.time}</span>
                        <span>{slot.activity}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="possibility-commentary-banner">
                  <Sparkles size={15} aria-hidden="true" />
                  <span>“{activePossibility.commentary}”</span>
                </div>
              </div>

              {/* Miniature Carousel Depth Selector Strip */}
              <div className="carousel-thumb-strip" aria-hidden="true">
                {POSSIBILITIES_CATEGORIES.map((cat, idx) => (
                  <button
                    key={cat.id}
                    type="button"
                    tabIndex={-1}
                    className={`carousel-thumb-card ${idx === possibilityIdx ? 'is-current' : ''}`}
                    onClick={() => setPossibilityIdx(idx)}
                  >
                    <strong>{cat.title}</strong>
                    <span>{cat.propLabel}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ================================================================
            PART 3: INTERACTIVE "25TH HOUR CALCULATOR"
            ================================================================ */}
        <div
          className="hour-calculator-panel glass-rule-card interactive-3d-surface"
          aria-labelledby="calculator-heading"
        >
          <div className="calculator-header-row">
            <div>
              <span className="chapter-eyebrow">
                <Calculator size={13} aria-hidden="true" /> INTERACTIVE IMPACT CALCULATOR
              </span>
              <h3 id="calculator-heading" className="calculator-title">
                Interactive 25th Hour Calculator
              </h3>
              <p className="calculator-subtitle">
                Pick how you&apos;ll spend your 1 daily extra hour—see what compounds over a week, month, and full year.
              </p>
            </div>

            <div className="calculator-daily-badge">
              <strong>{dailyMinutes} min</strong>
              <span>per extra night</span>
            </div>
          </div>

          {/* Activity Picker + Daily Extra Time Slider */}
          <div className="calculator-inputs-row">
            <div
              className="calc-activity-pills"
              role="group"
              aria-label="Choose your daily 25th Hour focus"
            >
              {CALCULATOR_ACTIVITIES.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  aria-pressed={act.id === activeCalcActivity.id}
                  className={`scenario-pill-btn ${
                    act.id === activeCalcActivity.id ? 'is-selected' : ''
                  }`}
                  onClick={() => {
                    soundEngine.playSfx('tick', state.soundEnabled);
                    setCalcActivityId(act.id);
                  }}
                >
                  {act.label}
                </button>
              ))}
            </div>

            <label className="calc-slider-control">
              <span>
                Daily 25th Hour Commitment: <strong>{dailyMinutes} minutes / day</strong>
              </span>
              <input
                type="range"
                min={15}
                max={60}
                step={5}
                value={dailyMinutes}
                aria-label="Daily extra minutes committed"
                className="brass-range-input"
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
              />
            </label>
          </div>

          {/* Live Calculated Output Grid */}
          <div className="calc-metrics-grid" aria-live="polite">
            <article className="calc-metric-card">
              <span className="calc-horizon-label">1 Week</span>
              <strong className="calc-metric-value">
                {formatHours(weekHours)} Extra Hours
              </strong>
              <p className="calc-metric-desc">
                {activeCalcActivity.weekDesc(weekHours)}
              </p>
            </article>

            <article className="calc-metric-card">
              <span className="calc-horizon-label">1 Month</span>
              <strong className="calc-metric-value">
                {formatHours(monthHours)} Extra Hours
              </strong>
              <p className="calc-metric-desc">
                {activeCalcActivity.monthDesc(monthHours)}
              </p>
            </article>

            <article className="calc-metric-card is-highlight">
              <span className="calc-horizon-label">1 Year</span>
              <strong className="calc-metric-value">
                {formatHours(yearHours)} Extra Hours
              </strong>
              <p className="calc-metric-desc">
                {activeCalcActivity.yearDesc(yearHours, extraDaysPerYear)}
              </p>
            </article>
          </div>

          {/* Miss Minutes' Calculator Reaction */}
          <div className="miss-minutes-speech-card calc-reaction-card">
            <div className="mm-mini-avatar" aria-hidden="true">
              <MissMinutesFallback
                animationState="Celebrating"
                prop={activePossibility.prop}
                speaking
                compact
              />
            </div>
            <div>
              <span className="mm-speech-tag">MISS MINUTES&apos; REACTION</span>
              <p>“{calcReactionText}”</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
