import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste vectorielle : mâle adulte de Phyllium philippinicum.
 * Morphologie exacte (dimorphisme sexuel) :
 * - Silhouette allongée et mince (nettement plus étroite que la femelle)
 * - Longues antennes fines sur la tête
 * - 6 pattes fines attachées au thorax (lobes très discrets)
 * - Élytres courts (tegmina) + longues ailes postérieures translucides nervurées couvrant l'abdomen
 */
export const PhylliumMale: IllustrationComponent = ({
  title = 'Planche naturaliste de Phyllium philippinicum mâle adulte',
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
        <linearGradient id="male-body-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#94B57D" />
          <stop offset="100%" stopColor="#6D915B" />
        </linearGradient>
        <linearGradient id="male-wing-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#DCE8D1" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#B8CEAD" stopOpacity="0.68" />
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

      {/* Rameau d'observation */}
      <g data-part="branch">
        <path
          d="M 48 250 Q 170 220 315 190"
          fill="none"
          stroke="#89735D"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M 244 205 Q 272 174 304 176 Q 278 202 244 205 Z"
          fill="#A8B5A2"
          fillOpacity="0.45"
          stroke="#6A8364"
          strokeWidth="1.2"
        />
      </g>

      <ellipse cx="180" cy="168" rx="46" ry="96" fill="#304D3C" fillOpacity="0.06" />

      <g transform="translate(180 162) rotate(-7)">
        {/* 6 pattes fines articulées attachées au thorax */}
        <g data-part="legs" stroke="#304D3C" strokeWidth="1.5" strokeLinejoin="round" fill="none">
          {/* Paire antérieure */}
          <path d="M -5 -52 L -30 -72 L -54 -94 L -62 -98" strokeLinecap="round" />
          <path d="M 5 -52 L 30 -72 L 54 -94 L 62 -98" strokeLinecap="round" />
          <path d="M -12 -58 Q -24 -68 -31 -67 Q -22 -58 -12 -58 Z" fill="#89A978" />
          <path d="M 12 -58 Q 24 -68 31 -67 Q 22 -58 12 -58 Z" fill="#89A978" />

          {/* Paire médiane */}
          <path d="M -8 -28 L -48 -36 L -74 -26 L -83 -18" strokeLinecap="round" />
          <path d="M 8 -28 L 48 -36 L 74 -26 L 83 -18" strokeLinecap="round" />
          <path d="M -20 -31 Q -34 -37 -44 -34 Q -32 -27 -20 -31 Z" fill="#89A978" />
          <path d="M 20 -31 Q 34 -37 44 -34 Q 32 -27 20 -31 Z" fill="#89A978" />

          {/* Paire postérieure */}
          <path d="M -9 -6 L -48 8 L -66 44 L -72 56" strokeLinecap="round" />
          <path d="M 9 -6 L 48 8 L 66 44 L 72 56" strokeLinecap="round" />
          <path d="M -20 -2 Q -34 2 -43 7 Q -32 9 -20 -2 Z" fill="#89A978" />
          <path d="M 20 -2 Q 34 2 43 7 Q 32 9 20 -2 Z" fill="#89A978" />
        </g>

        {/* Abdomen étroit allongé visible sous les ailes */}
        <g data-part="abdomen">
          <path
            d="M 0 -14 C 15 -14 23 8 22 44 C 21 72 13 94 0 100 C -13 94 -21 72 -22 44 C -23 8 -15 -14 0 -14 Z"
            fill="url(#male-body-grad)"
            stroke="#304D3C"
            strokeWidth="1.8"
          />
          <line x1="0" y1="-12" x2="0" y2="97" stroke="#DDE8D2" strokeWidth="1.2" />
        </g>

        {/* Longues ailes postérieures translucides déployées au repos le long du corps */}
        <g data-part="wings">
          <path
            d="M -2 -18 C -20 -12 -28 18 -24 58 C -20 82 -10 92 -1 94 Z"
            fill="url(#male-wing-grad)"
            stroke="#4F6E53"
            strokeWidth="1.3"
          />
          <path
            d="M 2 -18 C 20 -12 28 18 24 58 C 20 82 10 92 1 94 Z"
            fill="url(#male-wing-grad)"
            stroke="#4F6E53"
            strokeWidth="1.3"
          />
          {/* Fines nervures longitudinales des ailes de vol */}
          <g stroke="#5D7D5C" strokeWidth="0.9" opacity="0.7" fill="none">
            <path d="M -3 -8 C -11 18 -14 48 -10 82" />
            <path d="M -4 2 C -17 24 -20 50 -16 78" />
            <path d="M 3 -8 C 11 18 14 48 10 82" />
            <path d="M 4 2 C 17 24 20 50 16 78" />
          </g>
          {/* Élytres antérieurs courts (tegmina) */}
          <path
            d="M -2 -26 C -13 -24 -18 -8 -15 8 C -10 13 -4 14 -1 14 Z"
            fill="#7D9E6E"
            stroke="#304D3C"
            strokeWidth="1.4"
          />
          <path
            d="M 2 -26 C 13 -24 18 -8 15 8 C 10 13 4 14 1 14 Z"
            fill="#7D9E6E"
            stroke="#304D3C"
            strokeWidth="1.4"
          />
        </g>

        {/* Thorax étroit */}
        <g data-part="thorax">
          <path
            d="M -8 -26 L -6 -44 L 6 -44 L 8 -26 Z"
            fill="#88A778"
            stroke="#304D3C"
            strokeWidth="1.6"
          />
          <path
            d="M -5.5 -44 L -5 -58 L 5 -58 L 5.5 -44 Z"
            fill="#92B182"
            stroke="#304D3C"
            strokeWidth="1.5"
          />
        </g>

        {/* Tête proportionnellement marquée + yeux + 2 longues antennes caractéristiques du mâle */}
        <g data-part="head">
          <ellipse cx="0" cy="-66" rx="7.5" ry="7.8" fill="#92B283" stroke="#304D3C" strokeWidth="1.6" />
          <circle cx="-6" cy="-68" r="2.3" fill="#304D3C" />
          <circle cx="6" cy="-68" r="2.3" fill="#304D3C" />
          <g data-part="antennae" stroke="#304D3C" strokeWidth="1.5" strokeLinecap="round" fill="none">
            <path d="M -3 -73 C -14 -92 -28 -104 -46 -110" />
            <path d="M 3 -73 C 14 -92 28 -104 46 -110" />
            {/* Légère segmentation évoquant les articles antennaires */}
            <path d="M -17 -89 l -1.5 -1.2 M -30 -100 l -1.5 -1" strokeWidth="2.2" />
            <path d="M 17 -89 l 1.5 -1.2 M 30 -100 l 1.5 -1" strokeWidth="2.2" />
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
        Phyllium philippinicum (♂) · Planche naturaliste
      </text>
    </svg>
  );
};
