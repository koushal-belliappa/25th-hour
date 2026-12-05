import { MissMinutesAnimationState, MissMinutesProp } from '../../scenes/MissMinutes/MissMinutes3D';

interface MissMinutesFallbackProps {
  animationState?: MissMinutesAnimationState;
  speaking?: boolean;
  className?: string;
  label?: string;
  compact?: boolean;
  crtMonitor?: boolean;
  animated?: boolean;
  stern?: boolean;
  prop?: MissMinutesProp;
}

export function MissMinutesFallback({
  animationState = 'Idle',
  speaking = false,
  className = '',
  label,
  compact = false,
  crtMonitor = false,
  animated = false,
  stern = false,
  prop = 'none',
}: MissMinutesFallbackProps) {
  const isWave =
    animationState === 'Waving' ||
    animationState === 'Waving goodbye' ||
    animationState === 'Celebrating';
  const isPoint = animationState === 'Pointing' || animationState === 'Peeking';
  const isSleeping = animationState === 'Sleeping';
  const isStern = stern || animationState === 'Landing' || animationState === 'Thinking';
  const isSurprised = animationState === 'Surprised' || animationState === 'Excited';
  const isMouthOpen =
    !isStern && (speaking || animationState === 'Laughing' || animationState === 'Speaking');

  // Clock hands double as expressive central eyebrows / pointers
  const hourAngleDeg = isStern ? -64 : isSurprised ? -28 : isPoint ? -82 : -46;
  const minAngleDeg = isStern ? 64 : isSurprised ? 28 : 48;

  const svg = (
    <svg
      viewBox={compact ? '26 26 168 168' : '0 0 220 264'}
      className={`${className} ${crtMonitor ? 'tva-crt-phosphor-svg' : ''} ${animated ? 'is-crt-animated' : ''}`}
      data-stern={isStern ? 'true' : 'false'}
      data-prop={prop}
      data-crt-animated={animated ? 'true' : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id="mmTvaDial" cx="46%" cy="38%" r="64%">
          <stop offset="0%" stopColor="#ffe5b4" />
          <stop offset="68%" stopColor="#ffb703" />
          <stop offset="100%" stopColor="#ff6b00" />
        </radialGradient>
        <linearGradient id="mmShoeOrange" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e86a17" />
          <stop offset="100%" stopColor="#a8430b" />
        </linearGradient>
      </defs>

      {!compact && (
        <>
          {/* Noodle-like Smooth Rubber-Hose Legs (attached directly to bottom of clock casing) */}
          <g fill="none" stroke="#2b1d16" strokeWidth="9.5" strokeLinecap="round">
            <path d="M88 175 Q78 202 82 228" />
            <path d="M132 175 Q142 202 138 228" />
          </g>

          {/* Chunky Retro Orange-Brown Heeled Shoes */}
          <g stroke="#2b1d16" strokeWidth="2.4" strokeLinejoin="round">
            {/* Left shoe: cream spat cuff + chunky block heel + rounded retro toe */}
            <path d="M62 238 L78 238 L78 247 L63 247 Z" fill="#2b1d16" />
            <path
              d="M60 236 C56 225 68 220 88 224 C98 226 102 236 94 240 L60 238 Z"
              fill="url(#mmShoeOrange)"
            />
            <ellipse cx="81" cy="224" rx="10" ry="4.5" fill="#ffe5b4" />

            {/* Right shoe */}
            <path d="M142 238 L158 238 L157 247 L142 247 Z" fill="#2b1d16" />
            <path
              d="M160 236 C164 225 152 220 132 224 C122 226 118 236 126 240 L160 238 Z"
              fill="url(#mmShoeOrange)"
            />
            <ellipse cx="139" cy="224" rx="10" ry="4.5" fill="#ffe5b4" />
          </g>

          {/* Left Rubber-Hose Arm & Oversized White Glove with 3 Black Darts */}
          <g>
            <path
              d={isPoint ? 'M46 116 Q20 100 10 82' : 'M46 116 Q16 138 26 164'}
              stroke="#2b1d16"
              strokeWidth="9.5"
              strokeLinecap="round"
              fill="none"
            />
            <g transform={isPoint ? 'translate(10, 80) rotate(-28)' : 'translate(26, 166) rotate(12)'}>
              <ellipse cx="0" cy="0" rx="15" ry="13" fill="#ffffff" stroke="#2b1d16" strokeWidth="2.4" />
              {/* Three signature cartoon darts on back of glove */}
              <path d="M-6 -6 L-4 4 M0 -7 L0 5 M6 -6 L4 4" stroke="#2b1d16" strokeWidth="2" strokeLinecap="round" />
            </g>
          </g>
        </>
      )}

      {/* Circular Flat-Faced Analog Clock Body (No separate torso) */}
      <circle cx="110" cy="112" r="71" fill="#2b1d16" />
      <circle cx="110" cy="112" r="67.5" fill="#ff6b00" />
      <circle cx="110" cy="112" r="59.5" fill="url(#mmTvaDial)" stroke="#2b1d16" strokeWidth="3.2" />

      {/* Crisp Dial Hour Ticks */}
      {Array.from({ length: 12 }, (_, idx) => {
        const rad = (idx * 30 * Math.PI) / 180;
        const r1 = idx % 3 === 0 ? 48 : 51;
        const r2 = 56.5;
        return (
          <line
            key={idx}
            x1={110 + Math.sin(rad) * r1}
            y1={112 - Math.cos(rad) * r1}
            x2={110 + Math.sin(rad) * r2}
            y2={112 - Math.cos(rad) * r2}
            stroke="#2b1d16"
            strokeWidth={idx % 3 === 0 ? 3.2 : 1.6}
            strokeLinecap="round"
          />
        );
      })}

      {/* Classic 1930s Pie-Cut Cartoon Eyes + 3 Distinct Upper Eyelashes Each */}
      {[-1, 1].map((dir) => {
        const cx = 110 + dir * 20;
        const cy = 96;
        const px = cx + (isPoint ? -2.5 : dir * -0.5);
        const py = cy + (isStern ? 2 : 0);
        return (
          <g key={dir}>
            {/* Three distinct curved upper eyelashes */}
            <g stroke="#2b1d16" strokeWidth="2.4" strokeLinecap="round" fill="none">
              <path d={`M ${cx + dir * 4} ${cy - 15} Q ${cx + dir * 7} ${cy - 22} ${cx + dir * 11} ${cy - 23}`} />
              <path d={`M ${cx + dir * 8} ${cy - 11} Q ${cx + dir * 13} ${cy - 17} ${cx + dir * 17} ${cy - 16}`} />
              <path d={`M ${cx + dir * 10} ${cy - 6} Q ${cx + dir * 15} ${cy - 10} ${cx + dir * 18} ${cy - 8}`} />
            </g>
            {isSleeping ? (
              <path d={`M ${cx - 10} ${cy + 2} Q ${cx} ${cy + 7} ${cx + 10} ${cy + 2}`} stroke="#2b1d16" strokeWidth="2.8" fill="none" />
            ) : (
              <>
                <ellipse
                  cx={cx}
                  cy={cy}
                  rx="11.5"
                  ry={isSurprised ? 17 : 15}
                  fill="#ffffff"
                  stroke="#2b1d16"
                  strokeWidth="2.4"
                />
                {/* Black pie-cut pupil (circle missing triangular upper-right pie slice) */}
                <path
                  className="mm-crt-pupil"
                  d={`M ${px} ${py} L ${px + 6.8} ${py - 5.2} A 8.4 8.4 0 1 0 ${px + 7.2} ${py + 3.2} Z`}
                  fill="#2b1d16"
                />
              </>
            )}
          </g>
        );
      })}

      {/* Central Black Clock Hands Doubling as Expressive Eyebrows / Pointers */}
      <g className="mm-crt-brows" transform={`translate(110, ${isStern ? 88 : 92})`}>
        <g transform={`rotate(${hourAngleDeg})`}>
          <path d="M-2.2 0 L-1.6 -26 L-5 -26 L0 -36 L5 -26 L1.6 -26 L2.2 0 Z" fill="#2b1d16" />
        </g>
        <g transform={`rotate(${minAngleDeg})`}>
          <path d="M-2 0 L-1.4 -32 L-4.5 -32 L0 -42 L4.5 -32 L1.4 -32 L2 0 Z" fill="#2b1d16" />
        </g>
        <circle cx="0" cy="0" r="4.5" fill="#ffb703" stroke="#2b1d16" strokeWidth="2" />
      </g>

      {/* Outfit / Category Prop: Tiny Reading Glasses */}
      {prop === 'glasses' && (
        <g stroke="#d4a64e" strokeWidth="2.8" fill="rgba(255, 229, 180, 0.24)">
          <circle cx="90" cy="96" r="16" />
          <circle cx="130" cy="96" r="16" />
          <path d="M106 96 Q110 92 114 96" fill="none" />
          <line x1="69" y1="92" x2="74" y2="95" />
          <line x1="146" y1="95" x2="151" y2="92" />
        </g>
      )}

      {/* Outfit / Category Prop: Retro TVA Headphones */}
      {prop === 'headphones' && (
        <g>
          <path d="M38 112 A 72 72 0 0 1 182 112" fill="none" stroke="#2b1d16" strokeWidth="7" strokeLinecap="round" />
          <path d="M40 110 A 70 70 0 0 1 180 110" fill="none" stroke="#d4a64e" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="30" y="96" width="13" height="28" rx="6" fill="#d4a64e" stroke="#2b1d16" strokeWidth="2.2" />
          <rect x="177" y="96" width="13" height="28" rx="6" fill="#d4a64e" stroke="#2b1d16" strokeWidth="2.2" />
        </g>
      )}

      {/* Expressive Mouth: Wide Cheerful Smile + White Teeth + Red Tongue vs Tight Flat Displeased Line */}
      {isMouthOpen ? (
        <g>
          <path d="M84 126 Q110 156 136 126 Z" fill="#2b1d16" stroke="#2b1d16" strokeWidth="2.6" strokeLinejoin="round" />
          {/* White upper teeth */}
          <path d="M89 127 Q110 132 131 127 L129 133 Q110 136 91 133 Z" fill="#ffffff" />
          {/* Visible red cartoon tongue */}
          <path d="M98 142 Q110 133 122 142 Q110 151 98 142 Z" fill="#d62828" />
        </g>
      ) : isStern ? (
        <line x1="91" y1="133" x2="129" y2="133" stroke="#2b1d16" strokeWidth="3.6" strokeLinecap="round" />
      ) : (
        <path d="M86 125 Q110 148 134 125" stroke="#2b1d16" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      )}

      {!compact && (
        /* Right Rubber-Hose Arm & Oversized White Glove with 3 Black Darts */
        <g className="mm-crt-right-arm">
          <path
            d={isWave ? 'M174 114 Q202 82 194 50' : 'M174 116 Q204 138 194 164'}
            stroke="#2b1d16"
            strokeWidth="9.5"
            strokeLinecap="round"
            fill="none"
          />
          <g transform={isWave ? 'translate(194, 48) rotate(18)' : 'translate(194, 166) rotate(-12)'}>
            {prop === 'mug' && (
              <g transform="translate(8, -22) rotate(-16)">
                <rect x="-10" y="0" width="20" height="22" rx="3" fill="#ffe5b4" stroke="#2b1d16" strokeWidth="2.2" />
                <path d="M10 5 Q17 5 17 11 Q17 17 10 17" fill="none" stroke="#2b1d16" strokeWidth="2.2" />
                <path d="M-4 -4 Q-6 -11 -2 -15 M4 -4 Q2 -11 6 -15" fill="none" stroke="#ff9e00" strokeWidth="2" strokeLinecap="round" />
              </g>
            )}
            {prop === 'paintbrush' && (
              <g transform="translate(6, -24) rotate(24)">
                <rect x="-2.5" y="-6" width="5" height="32" rx="2" fill="#b87333" stroke="#2b1d16" strokeWidth="1.6" />
                <rect x="-3" y="-12" width="6" height="7" fill="#d4a64e" stroke="#2b1d16" strokeWidth="1.4" />
                <path d="M-4 -12 Q0 -25 4 -12 Z" fill="#ff6b00" stroke="#2b1d16" strokeWidth="1.5" />
              </g>
            )}
            <ellipse cx="0" cy="0" rx="15" ry="13" fill="#ffffff" stroke="#2b1d16" strokeWidth="2.4" />
            <path d="M-6 -6 L-4 4 M0 -7 L0 5 M6 -6 L4 4" stroke="#2b1d16" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      )}
    </svg>
  );

  if (crtMonitor) {
    return (
      <div className={`tva-crt-monitor ${compact ? 'is-compact' : ''} ${animated ? 'is-animated-cameo' : ''}`}>
        <div className="tva-crt-screen">{svg}</div>
      </div>
    );
  }

  return svg;
}

/** Miniature 3D-tilting Hologram Miss Minutes standing on a corner brass projector pad */
export function RuleCornerHologram({
  animationState = 'Pointing',
  stern = false,
  prop = 'none',
}: {
  animationState?: MissMinutesAnimationState;
  stern?: boolean;
  prop?: MissMinutesProp;
}) {
  return (
    <div className="rule-corner-holo" aria-hidden="true">
      <div className="rule-holo-beam" />
      <MissMinutesFallback
        animationState={animationState}
        stern={stern}
        prop={prop}
        className="rule-holo-svg"
      />
      <div className="rule-holo-pad" />
    </div>
  );
}
