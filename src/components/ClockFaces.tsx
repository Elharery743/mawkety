import React from 'react';
import { ClockStyleId, WidgetSize } from '../types';
import { formatNumber } from '../utils/prayerTimes';

interface ClockFaceProps {
  now: Date;
  styleId: ClockStyleId;
  size: WidgetSize;
  use24Hour: boolean;
  useArabicIndic: boolean;
  accentHex: string;
  dayProgress: number; // 0..1
  nextPrayerLabel: string;
  countdownFormatted: string;
}

function getAnalogPixelSize(size: WidgetSize): number {
  if (size === 'compact') return 148;
  if (size === 'large') return 260;
  return 204;
}

export const ClockFace: React.FC<ClockFaceProps> = ({
  now,
  styleId,
  size,
  use24Hour,
  useArabicIndic,
  accentHex,
  dayProgress,
  nextPrayerLabel,
  countdownFormatted,
}) => {
  const hrs24 = now.getHours();
  const mins = now.getMinutes();
  const secs = now.getSeconds();

  const secDeg = secs * 6;
  const minDeg = mins * 6 + secs * 0.1;
  const hourDeg = ((hrs24 % 12) + mins / 60) * 30;

  const hDisplay = use24Hour
    ? String(hrs24).padStart(2, '0')
    : String(hrs24 % 12 === 0 ? 12 : hrs24 % 12).padStart(2, '0');
  const mDisplay = String(mins).padStart(2, '0');
  const sDisplay = String(secs).padStart(2, '0');
  const period = hrs24 >= 12 ? 'م' : 'ص';

  if (styleId.startsWith('analog_')) {
    const px = getAnalogPixelSize(size);
    const isAndalusian = styleId === 'analog_andalusian';
    const isGilded = styleId === 'analog_gilded';
    const numerals = isAndalusian
      ? ['١٢', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩', '١٠', '١١']
      : ['12', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];

    return (
      <div className="flex flex-col items-center justify-center">
        <div
          className="relative flex items-center justify-center transition-transform duration-300"
          style={{ width: px, height: px }}
        >
          <svg viewBox="0 0 240 240" className="h-full w-full drop-shadow-md">
            <defs>
              <radialGradient id="dialGrad" cx="50%" cy="40%" r="65%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
                <stop offset="100%" stopColor="rgba(6,14,28,0.48)" />
              </radialGradient>
            </defs>

            {/* Outer bezel */}
            <circle
              cx="120"
              cy="120"
              r="112"
              fill="url(#dialGrad)"
              stroke={accentHex}
              strokeWidth={isGilded ? 2.8 : 1.5}
              strokeOpacity={isGilded ? 0.85 : 0.45}
            />

            {/* Gilded inner geometric 8-point rosette */}
            {(isGilded || isAndalusian) && (
              <g transform="translate(120,120)" fill="none" stroke={accentHex} opacity={isGilded ? 0.34 : 0.22}>
                <rect x="-56" y="-56" width="112" height="112" strokeWidth="1" />
                <rect x="-56" y="-56" width="112" height="112" strokeWidth="1" transform="rotate(45)" />
                <circle r="98" strokeWidth="0.7" strokeDasharray={isGilded ? '2 5' : undefined} />
              </g>
            )}

            {/* Hour tick marks */}
            {Array.from({ length: 60 }).map((_, i) => {
              const angle = (i * 6 - 90) * (Math.PI / 180);
              const isHour = i % 5 === 0;
              const rOuter = 104;
              const rInner = isHour ? 93 : 99;
              return (
                <line
                  key={i}
                  x1={120 + rInner * Math.cos(angle)}
                  y1={120 + rInner * Math.sin(angle)}
                  x2={120 + rOuter * Math.cos(angle)}
                  y2={120 + rOuter * Math.sin(angle)}
                  stroke={isHour ? accentHex : 'rgba(255,255,255,0.42)'}
                  strokeWidth={isHour ? 2.2 : 0.9}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Numerals */}
            {!isGilded &&
              [0, 3, 6, 9].map((idx) => {
                const angle = (idx * 30 - 90) * (Math.PI / 180);
                const rText = 77;
                return (
                  <text
                    key={idx}
                    x={120 + rText * Math.cos(angle)}
                    y={120 + rText * Math.sin(angle)}
                    fill="rgba(255,255,255,0.92)"
                    fontSize={isAndalusian ? '17' : '15'}
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{ fontFamily: isAndalusian ? 'Amiri, serif' : 'Tajawal, sans-serif' }}
                  >
                    {useArabicIndic && !isAndalusian ? formatNumber(numerals[idx], true) : numerals[idx]}
                  </text>
                );
              })}

            {isGilded &&
              numerals.map((num, idx) => {
                const angle = (idx * 30 - 90) * (Math.PI / 180);
                const rText = 79;
                return (
                  <text
                    key={idx}
                    x={120 + rText * Math.cos(angle)}
                    y={120 + rText * Math.sin(angle)}
                    fill={idx % 3 === 0 ? accentHex : 'rgba(255,255,255,0.82)'}
                    fontSize={idx % 3 === 0 ? '14' : '11'}
                    fontWeight="700"
                    textAnchor="middle"
                    dominantBaseline="central"
                    style={{ fontFamily: 'Amiri, serif' }}
                  >
                    {formatNumber(num, useArabicIndic)}
                  </text>
                );
              })}

            {/* Hour hand */}
            <g transform={`rotate(${hourDeg} 120 120)`}>
              <line
                x1="120"
                y1="128"
                x2="120"
                y2="68"
                stroke="#ffffff"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </g>

            {/* Minute hand */}
            <g transform={`rotate(${minDeg} 120 120)`}>
              <line
                x1="120"
                y1="130"
                x2="120"
                y2="46"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinecap="round"
                opacity="0.95"
              />
            </g>

            {/* Second hand */}
            <g transform={`rotate(${secDeg} 120 120)`}>
              <line
                x1="120"
                y1="138"
                x2="120"
                y2="34"
                stroke={accentHex}
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </g>

            {/* Center cap */}
            <circle cx="120" cy="120" r="6" fill={accentHex} />
            <circle cx="120" cy="120" r="2.4" fill="#0b182e" />
          </svg>
        </div>

        {/* Quiet digital companion line under analog clock */}
        <div className="mt-2.5 flex items-center gap-2 text-sm text-white/85 tabular-nums">
          <span>{formatNumber(`${hDisplay}:${mDisplay}:${sDisplay}`, useArabicIndic)}</span>
          {!use24Hour && <span className="text-xs text-white/70">{period}</span>}
        </div>
      </div>
    );
  }

  if (styleId === 'digital_ornate') {
    const textSize =
      size === 'compact' ? 'text-4xl' : size === 'large' ? 'text-7xl' : 'text-5xl sm:text-6xl';
    return (
      <div className="flex flex-col items-center justify-center py-2">
        <div className="relative rounded-2xl border border-white/20 bg-black/15 px-6 py-4 backdrop-blur-sm">
          <div className="flex items-baseline justify-center gap-2 font-display tabular-nums tracking-wide text-white">
            <span className={`${textSize} font-bold leading-none`}>
              {formatNumber(`${hDisplay}:${mDisplay}`, useArabicIndic)}
            </span>
            <span className="text-lg opacity-80" style={{ color: accentHex }}>
              {formatNumber(sDisplay, useArabicIndic)}
            </span>
            {!use24Hour && <span className="ms-1 text-base text-white/80">{period}</span>}
          </div>
          <div className="mt-2 flex items-center justify-center gap-2 text-xs text-white/75">
            <span>{nextPrayerLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums" style={{ color: accentHex }}>
              بعد {countdownFormatted}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (styleId === 'digital_timeline') {
    const textSize =
      size === 'compact' ? 'text-4xl' : size === 'large' ? 'text-7xl' : 'text-5xl sm:text-6xl';
    const pct = Math.max(2, Math.min(98, Math.round(dayProgress * 100)));
    return (
      <div className="flex w-full max-w-sm flex-col items-center justify-center py-2">
        <div className="flex items-baseline justify-center gap-2 tabular-nums text-white">
          <span className={`${textSize} font-extrabold leading-none`}>
            {formatNumber(`${hDisplay}:${mDisplay}`, useArabicIndic)}
          </span>
          <div className="flex flex-col items-start text-xs leading-tight">
            <span style={{ color: accentHex }}>{formatNumber(sDisplay, useArabicIndic)}</span>
            {!use24Hour && <span className="text-white/75">{period}</span>}
          </div>
        </div>

        {/* Quiet 24h day progression bar */}
        <div className="mt-4 w-full">
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, background: accentHex }}
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-white/70 tabular-nums">
            <span>بداية اليوم</span>
            <span>{formatNumber(pct, useArabicIndic)}٪ من اليوم</span>
            <span>منتصف الليل</span>
          </div>
        </div>
      </div>
    );
  }

  // Default: digital_clean
  const textSize =
    size === 'compact' ? 'text-5xl' : size === 'large' ? 'text-7xl sm:text-8xl' : 'text-6xl';
  return (
    <div className="flex flex-col items-center justify-center py-2">
      <div className="flex items-baseline justify-center gap-2.5 tabular-nums text-white">
        <span className={`${textSize} font-bold leading-none tracking-tight`}>
          {formatNumber(`${hDisplay}:${mDisplay}`, useArabicIndic)}
        </span>
        <div className="flex flex-col items-start text-sm font-medium">
          <span style={{ color: accentHex }}>{formatNumber(sDisplay, useArabicIndic)}</span>
          {!use24Hour && <span className="text-xs text-white/75">{period}</span>}
        </div>
      </div>
    </div>
  );
};
