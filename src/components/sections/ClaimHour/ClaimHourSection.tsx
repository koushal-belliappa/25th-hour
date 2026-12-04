import { useState } from 'react';
import { Ticket, Download, Copy, Share2, RotateCcw, Check } from 'lucide-react';
import { useExperience } from '../../../context/ExperienceContext';
import { CLAIM_DIALOGUE } from '../../../data/dialogue';
import { MUSEUM_OBJECTS } from '../../../data/museumObjects';
import { PERSONALITY_PROFILES } from '../../../data/quizData';
import { exportTicketPng } from '../../ticket/TicketRenderer';
import { MissMinutesFallback } from '../../character/MissMinutesFallback';
import { soundEngine } from '../../audio/soundEngine';

export function ClaimHourSection() {
  const { state, updateState } = useExperience();
  const [firstName, setFirstName] = useState(state.generatedTicket?.holderName === 'Timekeeper' ? '' : state.generatedTicket?.holderName ?? '');
  const [dreamInput, setDreamInput] = useState(() => {
    if (state.generatedTicket) return state.generatedTicket.dreamText;
    if (state.selectedDreamId === 'custom' && state.customDreamText.trim()) return state.customDreamText;
    const found = MUSEUM_OBJECTS.find((m) => m.id === state.selectedDreamId);
    return found ? `${found.name} — ${found.subtitle}` : 'Finish the song I started.';
  });
  const [printing, setPrinting] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const personalityTitle = state.timePersonality
    ? PERSONALITY_PROFILES[state.timePersonality].badgeTitle
    : 'UNLISTED TIMEKEEPER';

  const handleClaim = () => {
    const purpose = dreamInput.trim() || 'Spend sixty quiet minutes on what matters most.';
    const holder = firstName.trim() || 'Timekeeper';
    const issued = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    const codeNum = String(2400 + ((purpose.length * 97 + holder.length * 31) % 7500));
    const ticketId = `25H-${codeNum}`;

    setPrinting(true);
    soundEngine.playSfx('printer', state.soundEnabled);
    window.setTimeout(() => {
      soundEngine.playSfx('stamp', state.soundEnabled);
      setPrinting(false);
      updateState((prev) => ({
        ...prev,
        generatedTicket: {
          holderName: holder,
          dreamText: purpose,
          personalityTitle,
          issuedOn: issued,
          ticketId,
        },
      }));
    }, 450);
  };

  const ticket = state.generatedTicket;

  const handleCopyShareable = async () => {
    if (!ticket) return;
    const text = `THE 25TH HOUR — ${ticket.ticketId}\nHolder: ${ticket.holderName}\nReserved Time: 60 Minutes (24:00–25:00)\nPurpose: ${ticket.dreamText}\nStatus: CLAIMED`;
    try {
      await navigator.clipboard?.writeText(text);
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleNativeShare = async () => {
    if (!ticket || !navigator.share) return;
    try {
      await navigator.share({
        title: 'My 25th Hour Ticket',
        text: `I claimed 60 extra minutes (24:00–25:00) for: ${ticket.dreamText}`,
      });
    } catch {
      // ignore cancel
    }
  };

  return (
    <section
      id="claim-chapter"
      className="workshop-chapter-section claim-chapter"
      aria-labelledby="claim-chapter-heading"
    >
      <div className="container">
        <div className="chapter-header-center">
          <span className="chapter-eyebrow">CHAPTER ELEVEN · CLAIM THE 25TH HOUR</span>
          <h2 id="claim-chapter-heading" className="chapter-headline">
            YOUR HOUR IS WAITING.
          </h2>
          <p className="chapter-body">
            Generate your souvenir golden pass—no registration, email, or payment required.
          </p>
        </div>

        <div className="claim-printer-workbench">
          {/* Form Controls */}
          <div className="claim-form-card interactive-3d-surface">
            <div className="claim-field">
              <label htmlFor="claim-first-name">First Name (Optional)</label>
              <input
                id="claim-first-name"
                type="text"
                maxLength={40}
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Leave blank for Timekeeper"
                className="vintage-input"
              />
            </div>

            <div className="claim-field">
              <label htmlFor="claim-dream-input">Chosen Activity or Personal Dream</label>
              <input
                id="claim-dream-input"
                type="text"
                maxLength={110}
                value={dreamInput}
                onChange={(e) => setDreamInput(e.target.value)}
                className="vintage-input"
              />
            </div>

            <div className="claim-summary-meta">
              <span>Personality: <strong>{personalityTitle}</strong></span>
              <span>
                Allocated:{' '}
                <strong>
                  {Object.values(state.timeAllocation).reduce((a, b) => a + b, 0)}m / 60m
                </strong>
              </span>
            </div>

            <button
              type="button"
              className="btn-clockwork btn-claim-big"
              onClick={handleClaim}
              disabled={printing}
            >
              <Ticket size={19} aria-hidden="true" />
              <span>{printing ? 'Printing Golden Pass…' : 'CLAIM MY 25TH HOUR'}</span>
            </button>
          </div>

          {/* Vintage Ticket Printer & Resulting Souvenir Ticket */}
          <div className={`ticket-printer-bay ${printing ? 'is-printing' : ''}`}>
            <div className="printer-slot-bezel">
              <span className="printer-gear-spin" aria-hidden="true">⚙</span>
              <span>VINTAGE BUREAU PRINTER · DRAWER 25</span>
              <span className="printer-gear-spin" aria-hidden="true">⚙</span>
            </div>

            {ticket ? (
              <div className="claimed-ticket-reveal">
                <article className="souvenir-cream-ticket interactive-3d-surface" aria-label="Claimed 25th Hour Souvenir Ticket">
                  <div className="souvenir-left">
                    <div className="souvenir-top-strip">
                      <strong>THE 25TH HOUR</strong>
                      <span>MIDNIGHT LOST &amp; FOUND</span>
                    </div>
                    <div className="souvenir-meta-grid">
                      <div>
                        <small>HOLDER</small>
                        <strong>{ticket.holderName}</strong>
                      </div>
                      <div>
                        <small>RESERVED TIME</small>
                        <strong>60 MINUTES</strong>
                      </div>
                      <div>
                        <small>TIME PERSONALITY</small>
                        <strong>{ticket.personalityTitle}</strong>
                      </div>
                      <div>
                        <small>ISSUED ON</small>
                        <strong>{ticket.issuedOn}</strong>
                      </div>
                    </div>
                    <div className="souvenir-purpose">
                      <small>PURPOSE</small>
                      <p>“{ticket.dreamText}”</p>
                    </div>
                    <div className="souvenir-bottom-strip">
                      <span>TICKET ID: {ticket.ticketId}</span>
                      <span>STATUS: CLAIMED</span>
                    </div>
                  </div>

                  <div className="souvenir-perforation" aria-hidden="true" />

                  <div className="souvenir-right-stub">
                    <div className="claimed-stamp-seal">
                      <span>25TH HOUR</span>
                      <strong>CLAIMED</strong>
                      <small>24:00–25:00</small>
                    </div>
                  </div>
                </article>

                <div className="ticket-export-actions">
                  <button
                    type="button"
                    className="btn-clockwork-sm"
                    onClick={() => exportTicketPng(ticket)}
                  >
                    <Download size={15} /> <span>Download ticket as PNG</span>
                  </button>
                  <button type="button" className="btn-engraved-sm" onClick={handleCopyShareable}>
                    {copiedNotice ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copiedNotice ? 'Copied!' : 'Copy shareable text'}</span>
                  </button>
                  {typeof navigator !== 'undefined' && 'share' in navigator && (
                    <button type="button" className="btn-engraved-sm" onClick={handleNativeShare}>
                      <Share2 size={14} /> <span>Share</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-engraved-sm"
                    onClick={() => updateState((p) => ({ ...p, generatedTicket: null }))}
                  >
                    <RotateCcw size={14} /> <span>Reset &amp; New Ticket</span>
                  </button>
                </div>

                <div className="miss-minutes-speech-card" role="status">
                  <div className="mm-mini-avatar" aria-hidden="true">
                    <MissMinutesFallback animationState="Stamping a ticket" compact />
                  </div>
                  <div>
                    <span className="mm-speech-tag">MISS MINUTES</span>
                    {CLAIM_DIALOGUE.lines.map((l, idx) => (
                      <p key={idx}>“{l}”</p>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="printer-idle-well">
                <p>Press <strong>CLAIM MY 25TH HOUR</strong> to print and stamp your souvenir pass.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
