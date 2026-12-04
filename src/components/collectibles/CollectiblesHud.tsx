import { useState } from 'react';
import { Sparkles, KeyRound, Compass, ChevronUp, ChevronDown } from 'lucide-react';
import { useExperience } from '../../context/ExperienceContext';
import { COLLECTIBLE_FRAGMENTS } from '../../data/collectibles';

export function CollectiblesHud() {
  const { state, effectiveReducedMotion, setSecretModalOpen } = useExperience();
  const [open, setOpen] = useState(false);

  const count = state.collectedFragments.length;
  const complete = count >= COLLECTIBLE_FRAGMENTS.length;

  const jumpTo = (sectionId: string) => {
    setOpen(false);
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: effectiveReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  };

  return (
    <aside className="collectibles-hud" aria-label="Hidden Time Fragments Progress">
      {open && (
        <div className="collectibles-popover">
          <div className="collectibles-head">
            <strong>Time Fragments ({count} / 5)</strong>
            <span>Collect all 5 to open The Department of Forgotten Tomorrows</span>
          </div>

          <ul className="collectibles-list">
            {COLLECTIBLE_FRAGMENTS.map((frag) => {
              const found = state.collectedFragments.includes(frag.id);
              return (
                <li key={frag.id} className={`collectible-row ${found ? 'is-found' : ''}`}>
                  <div>
                    <strong>
                      {found ? '✦ ' : '○ '}
                      {frag.code}. {frag.title}
                    </strong>
                    <span>{found ? `Restored (${frag.locationLabel})` : frag.hint}</span>
                  </div>
                  {!found && (
                    <button
                      type="button"
                      className="btn-engraved-sm"
                      onClick={() => jumpTo(frag.sectionId)}
                    >
                      <Compass size={12} /> <span>Find</span>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {complete && (
            <button
              type="button"
              className="btn-clockwork-sm btn-full-width"
              onClick={() => {
                setOpen(false);
                setSecretModalOpen(true);
              }}
            >
              <KeyRound size={14} /> <span>Enter Secret Department</span>
            </button>
          )}
        </div>
      )}

      <div className="collectibles-pills">
        <button
          type="button"
          className={`collectibles-trigger ${complete ? 'is-complete' : ''}`}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <Sparkles size={14} aria-hidden="true" />
          <span>Fragments: {count}/5</span>
          {open ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
        </button>

        {complete && (
          <button
            type="button"
            className="collectibles-secret-btn"
            onClick={() => setSecretModalOpen(true)}
          >
            <KeyRound size={13} /> <span>Forgotten Tomorrows</span>
          </button>
        )}
      </div>
    </aside>
  );
}
