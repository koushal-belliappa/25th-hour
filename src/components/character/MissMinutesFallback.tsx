import { MissMinutesAnimationState } from '../../scenes/MissMinutes/MissMinutes3D';

interface MissMinutesFallbackProps {
  animationState?: MissMinutesAnimationState;
  speaking?: boolean;
  className?: string;
  label?: string;
  compact?: boolean;
}

export function MissMinutesFallback({
  animationState = 'Idle',
  speaking = false,
  className = '',
  label,
  compact = false,
}: MissMinutesFallbackProps) {
  const isWave =
    animationState === 'Waving' ||
    animationState === 'Waving goodbye' ||
    animationState === 'Celebrating';
  const isPoint = animationState === 'Pointing' || animationState === 'Peeking';
  const isSleeping = animationState === 'Sleeping';
  const isConfused = animationState === 'Landing' || animationState === 'Thinking';
  const isSurprised = animationState === 'Surprised' || animationState === 'Excited';

  return (
    <svg
      viewBox={compact ? '28 28 164 164' : '0 0 220 260'}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={!label}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <radialGradient id="mmVintageDial" cx="46%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#f4e7ce" />
          <stop offset="68%" stopColor="#ffcb8b" />
          <stop offset="100%" stopColor="#ff9635" />
        </radialGradient>
      </defs>

      {!compact && (
        <>
          <g stroke="#080d0b" strokeWidth="10" strokeLinecap="round" fill="none">
            <path d="M88 172 Q84 205 84 228" />
            <path d="M132 172 Q136 205 136 228" />
          </g>
          <g>
            <ellipse cx="78" cy="234" rx="18" ry="10" fill="#f4e7ce" stroke="#080d0b" strokeWidth="2.5" />
            <rect x="74" y="224" width="10" height="5" rx="1.5" fill="#d4a64e" />
            <ellipse cx="142" cy="234" rx="18" ry="10" fill="#f4e7ce" stroke="#080d0b" strokeWidth="2.5" />
            <rect x="136" y="224" width="10" height="5" rx="1.5" fill="#d4a64e" />
          </g>
          <g>
            <path
              d={isPoint ? 'M52 118 Q22 104 8 92' : 'M52 118 Q26 135 32 160'}
              stroke="#080d0b"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx={isPoint ? 8 : 32} cy={isPoint ? 92 : 162} r="13" fill="#f4e7ce" stroke="#080d0b" strokeWidth="2.2" />
          </g>
        </>
      )}

      {/* Clock Body */}
      <circle cx="110" cy="112" r="69" fill="#e67617" />
      <circle cx="110" cy="110" r="62" fill="url(#mmVintageDial)" stroke="#d4a64e" strokeWidth="3.5" />

      {Array.from({ length: 12 }, (_, idx) => {
        const rad = (idx * 30 * Math.PI) / 180;
        const r1 = idx % 3 === 0 ? 48 : 51;
        const r2 = 57;
        return (
          <line
            key={idx}
            x1={110 + Math.sin(rad) * r1}
            y1={110 - Math.cos(rad) * r1}
            x2={110 + Math.sin(rad) * r2}
            y2={110 - Math.cos(rad) * r2}
            stroke="#1f1208"
            strokeWidth={idx % 3 === 0 ? 3 : 1.6}
            strokeLinecap="round"
          />
        );
      })}

      {/* Clock hands */}
      <g stroke="#1f1208" strokeLinecap="round">
        <line x1="110" y1="110" x2="110" y2="80" strokeWidth="3.2" />
        <line x1="110" y1="110" x2="132" y2="96" strokeWidth="2.6" />
        <circle cx="110" cy="110" r="4.5" fill="#d4a64e" stroke="#1f1208" strokeWidth="1.5" />
      </g>

      {/* Eyes & Brows */}
      {[-1, 1].map((dir) => {
        const cx = 110 + dir * 20;
        const browTilt = isConfused && dir === 1 ? -6 : 0;
        return (
          <g key={dir}>
            <path
              d={`M ${cx - 10} ${73 + browTilt} Q ${cx} ${67 + browTilt} ${cx + 10} ${73 - browTilt}`}
              stroke="#1f1208"
              strokeWidth="2.8"
              fill="none"
              strokeLinecap="round"
            />
            {isSleeping ? (
              <path d={`M ${cx - 9} 94 Q ${cx} 99 ${cx + 9} 94`} stroke="#1f1208" strokeWidth="2.6" fill="none" />
            ) : (
              <>
                <ellipse cx={cx} cy="92" rx="10.5" ry={isSurprised ? 16 : 14} fill="#f4e7ce" stroke="#1f1208" strokeWidth="2" />
                <ellipse cx={cx + (isPoint ? -3 : 1)} cy="93" rx="5" ry="7" fill="#080d0b" />
                <circle cx={cx + 2} cy="89" r="2.2" fill="#ffffff" />
              </>
            )}
          </g>
        );
      })}

      {/* Mouth */}
      {speaking || animationState === 'Laughing' ? (
        <path d="M89 124 Q110 148 131 124 Z" fill="#642c38" stroke="#1f1208" strokeWidth="2.8" />
      ) : isConfused ? (
        <path d="M94 128 Q110 123 126 128" stroke="#1f1208" strokeWidth="3.2" fill="none" strokeLinecap="round" />
      ) : (
        <path d="M88 124 Q110 144 132 124" stroke="#1f1208" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      )}

      {!compact && (
        <g>
          <path
            d={isWave ? 'M168 112 Q196 86 190 54' : 'M168 118 Q194 136 188 160'}
            stroke="#080d0b"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx={isWave ? 190 : 188} cy={isWave ? 54 : 162} r="13" fill="#f4e7ce" stroke="#080d0b" strokeWidth="2.2" />
        </g>
      )}
    </svg>
  );
}
