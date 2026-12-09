import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche botanique vectorielle : rameau de ronce (Rubus).
 * Feuilles composées dentelées, petits aiguillons sur la tige et fleur rose poudré.
 */
export const BrambleBranch: IllustrationComponent = ({
  title = 'Planche botanique d’un rameau de ronce avec feuilles dentelées et fleur',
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

      {/* Tige arquée avec petits aiguillons caractéristiques */}
      <g data-part="stem">
        <path
          d="M 48 256 Q 152 210 286 112"
          fill="none"
          stroke="#7A634E"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path d="M 102 229 l -7 -10 l 12 4 z" fill="#7A634E" />
        <path d="M 164 196 l 8 9 l -13 -3 z" fill="#7A634E" />
        <path d="M 218 158 l -6 -11 l 11 5 z" fill="#7A634E" />
      </g>

      {/* Feuille composée à 3 folioles dentelées */}
      <g data-part="leaves" stroke="#304D3C" strokeWidth="1.6" strokeLinejoin="round">
        {/* Foliole gauche */}
        <path
          d="M 136 208 C 92 192 66 156 76 122 C 110 128 136 164 136 208 Z"
          fill="#8CA87E"
        />
        {/* Foliole droite */}
        <path
          d="M 148 206 C 176 220 218 214 242 186 C 216 162 178 172 148 206 Z"
          fill="#94B086"
        />
        {/* Foliole terminale centrale */}
        <path
          d="M 142 204 C 112 162 120 100 164 74 C 194 108 192 166 142 204 Z"
          fill="#7D9B70"
        />
        {/* Nervures claires */}
        <g stroke="#E3EEDB" strokeWidth="1.2" fill="none" strokeLinecap="round">
          <path d="M 133 202 Q 102 164 81 128 M 108 176 L 86 172 M 118 158 L 106 140" />
          <path d="M 152 204 Q 194 198 234 186 M 184 198 L 200 206 M 204 194 L 220 178" />
          <path d="M 144 198 Q 152 140 163 82 M 151 154 L 132 138 M 156 130 L 176 116" />
        </g>
      </g>

      {/* Fleur délicate de ronce (rose poudré officiel) */}
      <g transform="translate(262 114)" data-part="flower">
        <g fill="#E8CACB" stroke="#89735D" strokeWidth="1.2">
          <ellipse cx="0" cy="-16" rx="10" ry="13" />
          <ellipse cx="15" cy="-5" rx="10" ry="13" transform="rotate(72 15 -5)" />
          <ellipse cx="9" cy="13" rx="10" ry="13" transform="rotate(144 9 13)" />
          <ellipse cx="-9" cy="13" rx="10" ry="13" transform="rotate(216 -9 13)" />
          <ellipse cx="-15" cy="-5" rx="10" ry="13" transform="rotate(288 -15 -5)" />
        </g>
        <circle cx="0" cy="0" r="6.5" fill="#D5BD88" stroke="#89735D" strokeWidth="1.2" />
      </g>

      <text
        x="30"
        y="286"
        fontSize="11"
        fontStyle="italic"
        fill="#5E4C3B"
        fontFamily="Fraunces Variable, Georgia, serif"
      >
        Ronce (Rubus) · Plante nourricière fréquente en élevage
      </text>
    </svg>
  );
};
