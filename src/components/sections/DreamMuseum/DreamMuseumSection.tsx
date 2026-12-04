import { useState } from 'react';
import { Sparkles, Check, PenLine, RotateCw } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { MUSEUM_OBJECTS, MuseumObjectItem } from '../../../data/museumObjects';
import { PERSONALITY_PROFILES } from '../../../data/quizData';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';
import { soundEngine } from '../../audio/soundEngine';

function ObjectArtIcon({ id }: { id: string }) {
  return (
    <svg viewBox="0 0 64 64" className="museum-obj-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill="rgba(9, 28, 23, 0.85)" stroke="#d4a64e" strokeWidth="1.6" />
      <text
        x="32"
        y="37"
        textAnchor="middle"
        fill="#f4e7ce"
        fontFamily="var(--font-mono)"
        fontSize="11"
        fontWeight="700"
      >
        {id.slice(0, 3).toUpperCase()}
      </text>
    </svg>
  );
}

export function DreamMuseumSection() {
  const { state, updateState, collectFragment } = useExperience();
  const [inspectedObj, setInspectedObj] = useState<MuseumObjectItem>(MUSEUM_OBJECTS[0]);
  const [rotationDeg, setRotationDeg] = useState<number>(0);

  const recommendedId = state.timePersonality
    ? PERSONALITY_PROFILES[state.timePersonality].recommendedDreamId
    : null;
  const hasFrag = state.collectedFragments.includes('frag-museum');

  const handleInspectAndSelect = (obj: MuseumObjectItem) => {
    setInspectedObj(obj);
    setRotationDeg((d) => (d + 25) % 360);
    soundEngine.playSfx('gear', state.soundEnabled);
    updateState((prev) => ({
      ...prev,
      selectedDreamId: obj.id,
    }));
  };

  return (
    <section
      id="museum-chapter"
      className="workshop-chapter-section museum-chapter"
      aria-labelledby="museum-chapter-heading"
    >
      <div className="container">
        <div className="chapter-header-center">
          <span className="chapter-eyebrow">CHAPTER SIX · MUSEUM OF UNFINISHED DREAMS</span>
          <h2 id="museum-chapter-heading" className="chapter-headline">
            What&apos;s Waiting in Drawer 25
          </h2>
          <p className="chapter-body">
            Inspect any floating artifact from Midnight Lost &amp; Found, hear Miss Minutes&apos; reaction, or write a dream of your own.
          </p>
        </div>

        <div className="museum-workbench-grid">
          {/* 12 Floating Objects Grid + Custom Option */}
          <div className="museum-objects-grid" role="group" aria-label="12 unfinished dream objects">
            {MUSEUM_OBJECTS.map((obj, idx) => {
              const isSelected = state.selectedDreamId === obj.id;
              const isInspected = inspectedObj.id === obj.id;
              const isRecommended = recommendedId === obj.id;
              return (
                <button
                  key={obj.id}
                  type="button"
                  aria-pressed={isSelected}
                  className={`dream-object-tile interactive-3d-surface ${isInspected ? 'is-inspected' : ''} ${
                    isSelected ? 'is-chosen' : ''
                  }`}
                  style={{ ['--float-delay' as string]: `${(idx % 4) * 0.4}s` }}
                  onClick={() => handleInspectAndSelect(obj)}
                >
                  {isRecommended && <span className="recommended-chip">For You</span>}
                  <ObjectArtIcon id={obj.id} />
                  <strong className="obj-name">{obj.name}</strong>
                  <span className="obj-subtitle">{obj.subtitle}</span>
                </button>
              );
            })}
          </div>

          {/* Detail Inspection Stage */}
          <aside className="museum-detail-stage interactive-3d-surface" aria-live="polite">
            <div className="detail-stage-top">
              <span className="detail-era">{inspectedObj.era}</span>
              <button
                type="button"
                className="btn-engraved-sm"
                onClick={() => setRotationDeg((d) => d + 45)}
                aria-label={`Rotate ${inspectedObj.name}`}
              >
                <RotateCw size={13} aria-hidden="true" />
                <span>Rotate</span>
              </button>
            </div>

            <div
              className="detail-3d-pedestal"
              style={{ transform: `perspective(750px) rotateX(12deg) rotateY(${rotationDeg}deg)` }}
            >
              <div className="pedestal-turntable-ring" aria-hidden="true" />
              <ObjectArtIcon id={inspectedObj.id} />
            </div>

            <h3 className="detail-obj-title">
              {inspectedObj.name} — {inspectedObj.subtitle}
            </h3>
            <p className="detail-obj-story">{inspectedObj.story}</p>

            <div className="detail-actions">
              <button
                type="button"
                className="btn-clockwork"
                onClick={() => handleInspectAndSelect(inspectedObj)}
              >
                <Check size={16} aria-hidden="true" />
                <span>
                  {state.selectedDreamId === inspectedObj.id
                    ? 'Selected for My Hour'
                    : 'Choose This Dream'}
                </span>
              </button>

              {!hasFrag ? (
                <button
                  type="button"
                  className="fragment-hotspot"
                  onClick={() => {
                    soundEngine.playSfx('fragment', state.soundEnabled);
                    collectFragment('frag-museum');
                  }}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>Collect Shard IV · Relic</span>
                </button>
              ) : (
                <span className="fragment-collected-badge">✦ Fragment IV Found</span>
              )}
            </div>

            {/* Miss Minutes Contextual Reaction */}
            <div className="miss-minutes-speech-card">
              <div className="mm-mini-avatar" aria-hidden="true">
                <MissMinutesFallback animationState="Excited" speaking compact />
              </div>
              <div>
                <span className="mm-speech-tag">MISS MINUTES REACTS</span>
                <p>“{inspectedObj.reaction}”</p>
              </div>
            </div>

            {/* Write My Own Dream */}
            <div className="museum-custom-dream-box">
              <label htmlFor="museum-custom-dream" className="custom-dream-label">
                <PenLine size={14} aria-hidden="true" />
                <span>Write My Own Personal Dream</span>
              </label>
              <input
                id="museum-custom-dream"
                type="text"
                maxLength={100}
                value={state.customDreamText}
                placeholder="Write a song, learn sambar from Amma, finish Chapter 1…"
                onFocus={() =>
                  updateState((prev) => ({ ...prev, selectedDreamId: 'custom' }))
                }
                onChange={(e) =>
                  updateState((prev) => ({
                    ...prev,
                    selectedDreamId: 'custom',
                    customDreamText: e.target.value,
                  }))
                }
                className="vintage-input"
              />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
