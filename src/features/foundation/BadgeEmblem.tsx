import type { BadgeId } from '@/core/progress/badges';

export interface BadgeEmblemProps {
  badgeId: BadgeId;
  unlocked: boolean;
  className?: string;
}

export function BadgeEmblem({ badgeId, unlocked, className = 'w-12 h-12' }: BadgeEmblemProps) {
  const ringFill = unlocked ? '#E8F2DF' : '#F6F0E1';
  const ringStroke = unlocked ? '#2F5E38' : '#7C653A';
  const accent = unlocked ? '#C28A22' : '#B08432';
  const leaf = unlocked ? '#3F7A48' : '#6A835C';

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="32" cy="32" r="29" fill={ringFill} stroke={ringStroke} strokeWidth="2.5" />
      <circle
        cx="32"
        cy="32"
        r="24"
        stroke={accent}
        strokeWidth="1.5"
        strokeDasharray={unlocked ? undefined : '3 2.5'}
      />

      {badgeId === 'badge-observateur-phyllies' && (
        <g stroke={ringStroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="29" cy="29" r="10" fill="#FFFFFF" fillOpacity={unlocked ? 0.9 : 0.72} />
          <path d="M36.5 36.5L45 45" stroke={accent} strokeWidth="3" />
          <path d="M29 23C25.5 26 25.5 32 29 35C32.5 32 32.5 26 29 23Z" fill={leaf} stroke={leaf} />
        </g>
      )}

      {badgeId === 'badge-soigneur-vivarium' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M32 17C26 25 22 30.5 22 35.5C22 41 26.5 45.5 32 45.5C37.5 45.5 42 41 42 35.5C42 30.5 38 25 32 17Z"
            fill={unlocked ? '#4C8A72' : '#789A89'}
            stroke={ringStroke}
            strokeWidth="2"
          />
          <path
            d="M27.5 36.5C27.5 39 29.5 41 32 41"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeOpacity="0.88"
          />
        </g>
      )}

      {badgeId === 'badge-expert-camouflage' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M17 34C22 22 35 19 46 25C41 37 29 42 17 34Z"
            fill={leaf}
            stroke={ringStroke}
            strokeWidth="2"
          />
          <path d="M18 33.5C27 30 36 27.5 44 25.5" stroke="#E8F2DF" strokeWidth="1.6" />
          <circle cx="33" cy="29" r="3" fill={accent} />
        </g>
      )}

      {badgeId === 'badge-maitre-cycle-vie' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M21 28A12 12 0 0 1 42 24"
            stroke={ringStroke}
            strokeWidth="2.4"
          />
          <path d="M40 19L43.5 24.5L37.5 25.5" stroke={ringStroke} strokeWidth="2.2" />
          <path
            d="M43 36A12 12 0 0 1 22 40"
            stroke={accent}
            strokeWidth="2.4"
          />
          <path d="M24 45L20.5 39.5L26.5 38.5" stroke={accent} strokeWidth="2.2" />
          <ellipse cx="32" cy="32" rx="4.5" ry="6" fill={leaf} stroke={ringStroke} strokeWidth="1.8" />
        </g>
      )}

      {badgeId === 'badge-naturaliste-accompli' && (
        <g strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M32 16L36.2 24.5L45.5 25.8L38.7 32.4L40.3 41.7L32 37.3L23.7 41.7L25.3 32.4L18.5 25.8L27.8 24.5L32 16Z"
            fill={accent}
            stroke={ringStroke}
            strokeWidth="2"
          />
          <circle cx="32" cy="30" r="3.5" fill="#FFF8E6" />
        </g>
      )}
    </svg>
  );
}

export function NaturalistSeal({ className = 'w-28 h-28' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 140"
      className={className}
      role="img"
      aria-label="Cachet Mission Phyllium — Apprenti Naturaliste"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="70" cy="70" r="65" fill="#F6F9F0" stroke="#2F5E38" strokeWidth="3" />
      <circle cx="70" cy="70" r="59" stroke="#B67E1C" strokeWidth="1.2" strokeDasharray="3.5 2.5" />
      <circle cx="70" cy="70" r="35" fill="#FCFBF7" stroke="#B67E1C" strokeWidth="1.6" />
      <path
        d="M52 75C57 59 71 55 86 62C80 77 66 84 52 75Z"
        fill="#3F7A48"
        stroke="#1E4226"
        strokeWidth="1.8"
      />
      <path d="M53 74.5C64 70 74 66.5 84 62.8" stroke="#EAF2E2" strokeWidth="1.5" />
      {/* Petites étoiles séparatrices à 9h et 3h */}
      <circle cx="20" cy="70" r="2" fill="#B67E1C" />
      <circle cx="120" cy="70" r="2" fill="#B67E1C" />
      <defs>
        <path id="seal-top-arc" d="M 25,70 A 45,45 0 1,1 115,70" />
        <path id="seal-bottom-arc" d="M 17,70 A 53,53 0 0,0 123,70" />
      </defs>
      <text
        fill="#1E4226"
        fontSize="9.2"
        fontWeight="700"
        letterSpacing="1.4"
      >
        <textPath href="#seal-top-arc" startOffset="50%" textAnchor="middle">
          MISSION PHYLLIUM
        </textPath>
      </text>
      <text
        fill="#7A5311"
        fontSize="8.2"
        fontWeight="700"
        letterSpacing="0.8"
      >
        <textPath href="#seal-bottom-arc" startOffset="50%" textAnchor="middle">
          APPRENTI NATURALISTE
        </textPath>
      </text>
    </svg>
  );
}
