import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche botanique vectorielle : rameau de chêne (Quercus).
 * Feuilles lobées caractéristiques et glands dans leurs cupules.
 */
export const OakBranch: IllustrationComponent = ({
  title = 'Planche botanique d’un rameau de chêne avec feuilles lobées et glands',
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

      {/* Branche ligneuse */}
      <g data-part="stem">
        <path
          d="M 52 248 Q 160 202 292 126"
          fill="none"
          stroke="#7B624B"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </g>

      {/* Feuilles de chêne lobées */}
      <g data-part="leaves" stroke="#304D3C" strokeWidth="1.6" strokeLinejoin="round">
        {/* Feuille supérieure */}
        <path
          d="M 140 198 C 122 182 104 178 106 162 C 108 148 92 142 96 126 C 100 112 90 100 104 90 C 118 82 130 62 148 64 C 166 66 172 86 184 98 C 194 108 182 124 184 138 C 186 154 170 160 168 176 C 166 190 152 194 140 198 Z"
          fill="#7F9C6E"
        />
        <path
          d="M 141 196 Q 144 130 148 70 M 142 162 L 114 148 M 144 134 L 106 116 M 143 152 L 176 140 M 146 120 L 176 108"
          fill="none"
          stroke="#E5EFE0"
          strokeWidth="1.3"
          strokeLinecap="round"
        />

        {/* Feuille latérale droite */}
        <path
          d="M 186 180 C 194 162 208 150 220 156 C 232 162 244 146 256 154 C 268 162 284 152 292 166 C 298 178 286 194 274 202 C 262 210 250 200 236 206 C 222 212 214 198 202 198 C 192 198 184 190 186 180 Z"
          fill="#92AE82"
        />
        <path
          d="M 190 184 Q 240 176 286 168 M 224 179 L 236 160 M 252 174 L 266 158 M 234 178 L 244 198"
          fill="none"
          stroke="#E5EFE0"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </g>

      {/* Deux glands caractéristiques dans leurs cupules */}
      <g data-part="acorns">
        <g transform="translate(230 120) rotate(22)">
          <path d="M -11 0 C -11 -8 11 -8 11 0 L 9 6 L -9 6 Z" fill="#6F5944" stroke="#4A3B2D" strokeWidth="1.4" />
          <path d="M -9 6 C -10 22 -4 30 0 32 C 4 30 10 22 9 6 Z" fill="#A88D6D" stroke="#4A3B2D" strokeWidth="1.4" />
        </g>
        <g transform="translate(256 108) rotate(36)">
          <path d="M -9 0 C -9 -7 9 -7 9 0 L 7.5 5 L -7.5 5 Z" fill="#6F5944" stroke="#4A3B2D" strokeWidth="1.4" />
          <path d="M -7.5 5 C -8 18 -3 25 0 27 C 3 25 8 18 7.5 5 Z" fill="#A88D6D" stroke="#4A3B2D" strokeWidth="1.4" />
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
        Chêne (Quercus) · Feuillage consommé par certaines espèces
      </text>
    </svg>
  );
};
