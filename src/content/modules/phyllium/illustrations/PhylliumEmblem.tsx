import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste vectorielle : femelle adulte de Phyllium philippinicum.
 * Morphologie exacte :
 * - Tête + 2 yeux composés + 2 antennes courtes
 * - Thorax en 3 segments (prothorax, mésothorax, métathorax) portant exactement 6 pattes à lobes foliaires
 * - Abdomen large aplati dorso-ventralement + élytres antérieurs (tegmina) nervurés
 */
export const PhylliumEmblem: IllustrationComponent = ({
  title = 'Planche naturaliste de Phyllium philippinicum femelle sur rameau',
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
        <linearGradient id="phyllium-leaf-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9DB88C" />
          <stop offset="55%" stopColor="#7C9D6D" />
          <stop offset="100%" stopColor="#5D7D53" />
        </linearGradient>
        <linearGradient id="phyllium-tegmina-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8AA87A" />
          <stop offset="100%" stopColor="#65865A" />
        </linearGradient>
        <linearGradient id="branch-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#7B644F" />
          <stop offset="100%" stopColor="#9C846B" />
        </linearGradient>
      </defs>

      {/* Cadre discret de planche botanique */}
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

      {/* Rameau végétal d'observation en arrière-plan */}
      <g data-part="branch">
        <path
          d="M 42 252 Q 150 226 318 194"
          fill="none"
          stroke="url(#branch-grad)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M 105 236 Q 82 200 54 192 Q 74 224 105 236 Z"
          fill="#A8B5A2"
          fillOpacity="0.45"
          stroke="#6A8364"
          strokeWidth="1.2"
        />
        <path
          d="M 244 210 Q 272 178 304 176 Q 278 205 244 210 Z"
          fill="#A8B5A2"
          fillOpacity="0.45"
          stroke="#6A8364"
          strokeWidth="1.2"
        />
      </g>

      {/* Ombre portée douce sur la planche */}
      <ellipse cx="182" cy="176" rx="76" ry="96" fill="#304D3C" fillOpacity="0.06" />

      {/* Spécimen femelle Phyllium philippinicum centré */}
      <g transform="translate(180 156) rotate(-8)">
        {/* 6 pattes articulées fixées au thorax (3 paires : prothorax, mésothorax, métathorax) */}
        <g data-part="legs" stroke="#304D3C" strokeWidth="1.6" strokeLinejoin="round">
          {/* Paire antérieure (prothorax) avec larges lobes fémoraux */}
          <path
            d="M -6 -68 L -32 -88 Q -48 -78 -35 -60 Q -20 -55 -6 -62 Z"
            fill="#85A576"
          />
          <path
            d="M 6 -68 L 32 -88 Q 48 -78 35 -60 Q 20 -55 6 -62 Z"
            fill="#85A576"
          />
          <path
            d="M -38 -78 L -58 -96 L -67 -99 M 38 -78 L 58 -96 L 67 -99"
            fill="none"
            strokeLinecap="round"
          />

          {/* Paire médiane (mésothorax) */}
          <path
            d="M -12 -38 L -54 -48 Q -66 -32 -47 -18 Q -30 -18 -12 -30 Z"
            fill="#8AA87B"
          />
          <path
            d="M 12 -38 L 54 -48 Q 66 -32 47 -18 Q 30 -18 12 -30 Z"
            fill="#8AA87B"
          />
          <path
            d="M -56 -34 L -82 -26 L -90 -18 M 56 -34 L 82 -26 L 90 -18"
            fill="none"
            strokeLinecap="round"
          />

          {/* Paire postérieure (métathorax) */}
          <path
            d="M -17 -10 L -60 4 Q -68 24 -46 34 Q -28 24 -16 4 Z"
            fill="#7E9E6E"
          />
          <path
            d="M 17 -10 L 60 4 Q 68 24 46 34 Q 28 24 16 4 Z"
            fill="#7E9E6E"
          />
          <path
            d="M -58 22 L -74 52 L -80 62 M 58 22 L 74 52 L 80 62"
            fill="none"
            strokeLinecap="round"
          />
        </g>

        {/* Abdomen large dorso-ventralement aplati en feuille */}
        <g data-part="abdomen">
          <path
            d="M 0 -20 C 32 -20 56 2 56 34 C 56 64 42 84 22 95 C 12 100 6 104 0 107 C -6 104 -12 100 -22 95 C -42 84 -56 64 -56 34 C -56 2 -32 -20 0 -20 Z"
            fill="url(#phyllium-leaf-grad)"
            stroke="#304D3C"
            strokeWidth="2"
          />
          {/* Petites taches brunes naturelles d'imitation foliaire sur les bords */}
          <path
            d="M -53 38 Q -47 40 -48 47 Q -54 45 -53 38 Z"
            fill="#89735D"
            fillOpacity="0.85"
          />
          <path
            d="M 52 52 Q 46 53 47 60 Q 53 58 52 52 Z"
            fill="#89735D"
            fillOpacity="0.8"
          />
          <circle cx="-30" cy="70" r="2.2" fill="#89735D" fillOpacity="0.7" />
          <circle cx="28" cy="28" r="1.9" fill="#89735D" fillOpacity="0.65" />

          {/* Nervure médiane et nervures secondaires arquées */}
          <g stroke="#DCE8D4" strokeLinecap="round" fill="none">
            <line x1="0" y1="-16" x2="0" y2="103" strokeWidth="1.8" />
            <path d="M 0 10 Q 20 14 38 24 M 0 28 Q 24 34 46 48 M 0 48 Q 22 55 40 70 M 0 68 Q 16 74 26 86" strokeWidth="1.25" />
            <path d="M 0 10 Q -20 14 -38 24 M 0 28 Q -24 34 -46 48 M 0 48 Q -22 55 -40 70 M 0 68 Q -16 74 -26 86" strokeWidth="1.25" />
          </g>
        </g>

        {/* Élytres (tegmina) foliaires recouvrant le dessus du thorax et la base de l'abdomen */}
        <g data-part="wings">
          <path
            d="M -2 -34 C -18 -30 -31 -8 -28 24 C -24 44 -12 52 -1 54 Z"
            fill="url(#phyllium-tegmina-grad)"
            stroke="#304D3C"
            strokeWidth="1.5"
          />
          <path
            d="M 2 -34 C 18 -30 31 -8 28 24 C 24 44 12 52 1 54 Z"
            fill="url(#phyllium-tegmina-grad)"
            stroke="#304D3C"
            strokeWidth="1.5"
          />
          <path
            d="M -2 -18 Q -16 -6 -21 16 M -2 4 Q -14 16 -17 34 M 2 -18 Q 16 -6 21 16 M 2 4 Q 14 16 17 34"
            fill="none"
            stroke="#E7F0E0"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
        </g>

        {/* Thorax : prothorax étroit + mésothorax élargi */}
        <g data-part="thorax">
          <path
            d="M -12 -34 L -9 -56 L 9 -56 L 12 -34 Z"
            fill="#88A778"
            stroke="#304D3C"
            strokeWidth="1.7"
          />
          <path
            d="M -7.5 -56 L -6.5 -70 L 6.5 -70 L 7.5 -56 Z"
            fill="#92B182"
            stroke="#304D3C"
            strokeWidth="1.6"
          />
        </g>

        {/* Tête, yeux composés et 2 courtes antennes (femelle) */}
        <g data-part="head">
          <ellipse cx="0" cy="-78" rx="8.5" ry="9" fill="#95B486" stroke="#304D3C" strokeWidth="1.7" />
          <circle cx="-6.5" cy="-80" r="2.2" fill="#304D3C" />
          <circle cx="6.5" cy="-80" r="2.2" fill="#304D3C" />
          <g data-part="antennae" stroke="#304D3C" strokeWidth="1.6" strokeLinecap="round" fill="none">
            <path d="M -3.5 -86.5 Q -6.5 -95 -10.5 -99" />
            <path d="M 3.5 -86.5 Q 6.5 -95 10.5 -99" />
          </g>
        </g>
      </g>

      {/* Légende discrète de planche de muséum */}
      <text
        x="30"
        y="286"
        fontSize="11"
        fontStyle="italic"
        fill="#5E4C3B"
        fontFamily="Fraunces Variable, Georgia, serif"
      >
        Phyllium philippinicum (♀) · Planche naturaliste
      </text>
    </svg>
  );
};
