import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste vectorielle : œuf de Phyllium philippinicum.
 * Morphologie inspirée des capsules d'œufs de Phylliidae évoquant une graine :
 * capsule brun terre côtelée, expansions latérales (pinnae) et opercule apical.
 */
export const PhylliumEgg: IllustrationComponent = ({
  title = "Planche naturaliste d'un œuf de Phyllium philippinicum ressemblant à une graine",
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
      <defs>
        <linearGradient id="egg-capsule-grad" x1="20%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#A9927B" />
          <stop offset="55%" stopColor="#89735D" />
          <stop offset="100%" stopColor="#5E4C3B" />
        </linearGradient>
      </defs>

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

      {/* Litière végétale discrète au sol */}
      <g data-part="litter">
        <path
          d="M 65 244 Q 178 232 292 246"
          fill="none"
          stroke="#C2B59F"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M 96 242 C 122 212 162 214 176 238 C 148 242 118 245 96 242 Z"
          fill="#D7C8B2"
          fillOpacity="0.6"
          stroke="#89735D"
          strokeWidth="1.2"
        />
      </g>

      <ellipse cx="180" cy="236" rx="44" ry="10" fill="#5E4C3B" fillOpacity="0.14" />

      {/* Capsule de l'œuf agrandie au centre */}
      <g transform="translate(180 146)" data-part="egg">
        {/* Crêtes / expansions latérales (pinnae) caractéristiques */}
        <path
          d="M -22 -48 C -36 -38 -42 -12 -38 20 C -34 46 -22 66 -12 72 L -18 -46 Z"
          fill="#A08971"
          stroke="#5E4C3B"
          strokeWidth="1.6"
        />
        <path
          d="M 22 -48 C 36 -38 42 -12 38 20 C 34 46 22 66 12 72 L 18 -46 Z"
          fill="#A08971"
          stroke="#5E4C3B"
          strokeWidth="1.6"
        />

        {/* Corps principal de la capsule */}
        <path
          d="M -21 -48 C -26 -20 -26 28 -18 64 C -10 76 10 76 18 64 C 26 28 26 -20 21 -48 Z"
          fill="url(#egg-capsule-grad)"
          stroke="#4A3B2D"
          strokeWidth="2"
        />

        {/* Reliefs de surface et crête médiane */}
        <path d="M 0 -46 L 0 68" stroke="#D2C1AD" strokeWidth="1.6" strokeLinecap="round" />
        <g stroke="#5E4C3B" strokeWidth="1.1" opacity="0.55" fill="none">
          <path d="M -14 -24 Q -6 -20 0 -22 Q 6 -20 14 -24" />
          <path d="M -17 0 Q -8 5 0 2 Q 8 5 17 0" />
          <path d="M -16 26 Q -8 30 0 27 Q 8 30 16 26" />
          <path d="M -12 48 Q -5 52 0 50 Q 5 52 12 48" />
        </g>

        {/* Opercule au sommet (couvercle par lequel sort le jeune phasme à l'éclosion) */}
        <g data-part="operculum">
          <path
            d="M -21 -48 C -18 -64 -8 -74 0 -76 C 8 -74 18 -64 21 -48 Z"
            fill="#B7A089"
            stroke="#4A3B2D"
            strokeWidth="1.8"
          />
          <ellipse cx="0" cy="-76" rx="5.5" ry="4" fill="#6F5B48" stroke="#4A3B2D" strokeWidth="1.4" />
          <path d="M -20 -48 Q 0 -43 20 -48" fill="none" stroke="#4A3B2D" strokeWidth="1.5" />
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
        Œuf de Phyllium philippinicum · Vue grossie (aspect de graine)
      </text>
    </svg>
  );
};
