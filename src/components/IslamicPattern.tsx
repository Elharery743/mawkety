import React from 'react';
import { SkyPhase } from '../types';

interface IslamicSkyBackgroundProps {
  skyPhase: SkyPhase;
}

const STARS = [
  { top: '8%', left: '12%', size: 2, delay: '0s' },
  { top: '14%', left: '28%', size: 2.5, delay: '1.1s' },
  { top: '10%', left: '54%', size: 1.8, delay: '2.2s' },
  { top: '18%', left: '72%', size: 2.6, delay: '0.7s' },
  { top: '7%', left: '88%', size: 2, delay: '1.8s' },
  { top: '26%', left: '16%', size: 1.5, delay: '2.8s' },
  { top: '24%', left: '42%', size: 1.8, delay: '0.4s' },
  { top: '31%', left: '82%', size: 2.2, delay: '1.5s' },
  { top: '38%', left: '6%', size: 1.8, delay: '3.1s' },
  { top: '22%', left: '63%', size: 1.6, delay: '2.4s' },
];

export const IslamicSkyBackground: React.FC<IslamicSkyBackgroundProps> = ({ skyPhase }) => {
  const showStars = skyPhase === 'night' || skyPhase === 'dawn';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Subtle geometric 8-point Islamic star tessellation */}
      <svg className="h-full w-full opacity-[0.065]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="islamic-tile"
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            <g fill="none" stroke="#ffffff" strokeWidth="1">
              <rect x="24" y="24" width="48" height="48" />
              <rect x="24" y="24" width="48" height="48" transform="rotate(45 48 48)" />
              <circle cx="48" cy="48" r="14" strokeWidth="0.7" />
              <path d="M0 48 L24 48 M72 48 L96 48 M48 0 L48 24 M48 72 L48 96" strokeWidth="0.6" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#islamic-tile)" />
      </svg>

      {/* Atmospheric celestial glow */}
      {skyPhase === 'dawn' && (
        <div
          className="absolute -bottom-24 left-1/2 h-[340px] w-[760px] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
          style={{ background: 'radial-gradient(circle, #ffd58b 0%, rgba(230,140,77,0.35) 55%, transparent 80%)' }}
        />
      )}
      {skyPhase === 'day' && (
        <div
          className="absolute -top-20 right-[12%] h-[320px] w-[320px] rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle, #fff3c4 0%, rgba(255,235,170,0.2) 60%, transparent 80%)' }}
        />
      )}
      {skyPhase === 'sunset' && (
        <div
          className="absolute -bottom-28 left-1/2 h-[360px] w-[800px] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
          style={{ background: 'radial-gradient(circle, #ffc678 0%, rgba(208,90,62,0.4) 55%, transparent 82%)' }}
        />
      )}
      {skyPhase === 'night' && (
        <>
          <div
            className="absolute top-12 left-[10%] h-[220px] w-[220px] rounded-full opacity-20 blur-3xl"
            style={{ background: 'radial-gradient(circle, #f3e0a8 0%, transparent 72%)' }}
          />
          <svg
            className="absolute top-10 left-[8%] h-14 w-14 opacity-45"
            viewBox="0 0 64 64"
            fill="none"
          >
            <path
              d="M36 10c-12 0-22 10-22 22s10 22 22 22c5.2 0 10-1.9 13.8-5-2.1.7-4.4 1-6.8 1-12 0-21.8-8-21.8-18S31 14 43 14c2.4 0 4.7.3 6.8 1C46 11.9 41.2 10 36 10z"
              fill="#f4e0a3"
            />
          </svg>
        </>
      )}

      {/* Subtle stars during night and early dawn */}
      {showStars &&
        STARS.map((star, idx) => (
          <span
            key={idx}
            className="animate-twinkle absolute rounded-full bg-amber-100"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              opacity: skyPhase === 'dawn' ? 0.35 : 0.75,
            }}
          />
        ))}
    </div>
  );
};

export const CornerArabesque: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M4 60 L4 22 C4 12 12 4 22 4 L60 4"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <path
      d="M12 48 L12 24 C12 17.5 17.5 12 24 12 L48 12"
      stroke="currentColor"
      strokeWidth="0.9"
      strokeLinecap="round"
      opacity="0.65"
    />
    <path
      d="M4 4 L16 16"
      stroke="currentColor"
      strokeWidth="0.9"
      opacity="0.45"
    />
    <rect x="13" y="13" width="6" height="6" transform="rotate(45 16 16)" stroke="currentColor" strokeWidth="0.9" />
  </svg>
);
