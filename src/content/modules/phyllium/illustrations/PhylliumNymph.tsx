import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste vectorielle : jeune phasme feuille (stade juvénile / nymphe).
 * Morphologie exacte :
 * - Tête + 2 courtes antennes + thorax + 6 pattes
 * - Abdomen aplati aux premiers stades, sans ailes adultes développées
 * - Teinte verte tendre posée sur une jeune feuille de ronce
 */
export const PhylliumNymph: IllustrationComponent = ({
  title = 'Planche naturaliste d’un jeune phasme feuille (stade juvénile) sur feuille',
  ...props
}) => {
  return (
    <svg
      viewBox="0 0 360 320"
      role="img"
      aria-label={title}
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <title>{title}</title>

      <rect
        x="10"
        y="10"
        width="340"
        height="300"
        rx="16"
        fill="#FAF7F0"
        stroke="#C8CEBE"
        strokeWidth="1.5"
      />
      <rect
        x="18"
        y="18"
        width="324"
        height="284"
        rx="11"
        fill="none"
        stroke="#D8DDD0"
        strokeWidth="1"
        strokeDasharray="3 4"
      />

      {/* Grande feuille support */}
      <g data-part="leaf-support">
        <path
          d="M 54 244 Q 140 198 286 154"
          fill="none"
          stroke="#89735D"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d="M 102 222 C 88 156 128 96 208 88 C 254 134 252 204 190 232 C 154 244 122 238 102 222 Z"
          fill="#C5D2BE"
          fillOpacity="0.48"
          stroke="#647D61"
          strokeWidth="1.5"
        />
        <path
          d="M 105 220 Q 160 156 208 90 M 146 178 L 128 148 M 168 152 L 154 120 M 156 172 L 194 184 M 176 146 L 214 156"
          fill="none"
          stroke="#FAF7F0"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>

      {/* Jeune phasme juvénile posé sur la feuille */}
      <g transform="translate(178 164) rotate(-20) scale(0.76)">
        {/* 6 pattes sur le thorax */}
        <g data-part="legs" stroke="#304D3C" strokeWidth="1.8" strokeLinejoin="round" fill="none">
          <path d="M -5 -48 L -28 -64 L -48 -78" strokeLinecap="round" />
          <path d="M 5 -48 L 28 -64 L 48 -78" strokeLinecap="round" />
          <path d="M -12 -52 Q -24 -62 -30 -56 Q -20 -46 -12 -52 Z" fill="#9BB988" />
          <path d="M 12 -52 Q 24 -62 30 -56 Q 20 -46 12 -52 Z" fill="#9BB988" />

          <path d="M -8 -26 L -40 -32 L -62 -20" strokeLinecap="round" />
          <path d="M 8 -26 L 40 -32 L 62 -20" strokeLinecap="round" />
          <path d="M -16 -28 Q -30 -34 -37 -26 Q -26 -20 -16 -28 Z" fill="#9BB988" />
          <path d="M 16 -28 Q 30 -34 37 -26 Q 26 -20 16 -28 Z" fill="#9BB988" />

          <path d="M -10 -4 L -42 12 L -56 38" strokeLinecap="round" />
          <path d="M 10 -4 L 42 12 L 56 38" strokeLinecap="round" />
          <path d="M -18 2 Q -32 6 -38 14 Q -26 16 -18 2 Z" fill="#9BB988" />
          <path d="M 18 2 Q 32 6 38 14 Q 26 16 18 2 Z" fill="#9BB988" />
        </g>

        {/* Abdomen juvénile aplati mais encore sans ailes développées */}
        <g data-part="abdomen">
          <path
            d="M 0 -10 C 20 -10 34 8 32 34 C 30 56 16 74 0 78 C -16 74 -30 56 -32 34 C -34 8 -20 -10 0 -10 Z"
            fill="#95B880"
            stroke="#304D3C"
            strokeWidth="2"
          />
          <g stroke="#E3EEDB" strokeWidth="1.3" strokeLinecap="round" fill="none">
            <line x1="0" y1="-8" x2="0" y2="74" />
            <path d="M 0 12 Q 14 16 24 24 M 0 30 Q 16 36 24 46 M 0 48 Q 11 54 16 62" />
            <path d="M 0 12 Q -14 16 -24 24 M 0 30 Q -16 36 -24 46 M 0 48 Q -11 54 -16 62" />
          </g>
        </g>

        {/* Thorax (prothorax, mésothorax, métathorax sans ailes adultes) */}
        <g data-part="thorax">
          <path d="M -9 -10 L -7 -34 L 7 -34 L 9 -10 Z" fill="#8BAE76" stroke="#304D3C" strokeWidth="1.8" />
          <path d="M -6.5 -34 L -5.5 -52 L 5.5 -52 L 6.5 -34 Z" fill="#98BA83" stroke="#304D3C" strokeWidth="1.7" />
        </g>

        {/* Tête + 2 antennes courtes */}
        <g data-part="head">
          <ellipse cx="0" cy="-60" rx="7.8" ry="8" fill="#9DC088" stroke="#304D3C" strokeWidth="1.8" />
          <circle cx="-5.8" cy="-62" r="2" fill="#304D3C" />
          <circle cx="5.8" cy="-62" r="2" fill="#304D3C" />
          <g data-part="antennae" stroke="#304D3C" strokeWidth="1.7" strokeLinecap="round" fill="none">
            <path d="M -3 -67 Q -6 -76 -10 -79" />
            <path d="M 3 -67 Q 6 -76 10 -79" />
          </g>
        </g>
      </g>

      <text
        x="30"
        y="286"
        fontSize="11"
        fontStyle="italic"
        fill="#5E4C3B"
        fontFamily="Fraunces Variable, Georgia, serif"
      >
        Jeune phasme feuille (stade juvénile) · Sans ailes adultes
      </text>
    </svg>
  );
};
