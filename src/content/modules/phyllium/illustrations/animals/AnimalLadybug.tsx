import type { IllustrationComponent } from '@/core/content/types';

/**
 * Planche naturaliste : coccinelle (coléoptère, classe des Insecta).
 * Anatomie : tête + 2 courtes antennes, thorax (pronotum) + 6 pattes, élytres recouvrant l'abdomen.
 */
export const AnimalLadybug: IllustrationComponent = ({
  title = 'Coccinelle naturaliste : 6 pattes, 2 courtes antennes et corps d’insecte',
  ...props
}) => {
  return (
    <svg viewBox="0 0 360 320" role="img" aria-label={title} xmlns="http://www.w3.org/2000/svg" {...props}>
      <title>{title}</title>
      <rect x="10" y="10" width="340" height="300" rx="16" fill="#FAF7F0" stroke="#C8CEBE" strokeWidth="1.5" />
      <rect x="18" y="18" width="324" height="284" rx="11" fill="none" stroke="#D8DDD0" strokeWidth="1" strokeDasharray="3 4" />

      <g transform="translate(180 162)">
        {/* 6 pattes articulées sortant de dessous le thorax */}
        <g stroke="#304D3C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M -28 -34 L -56 -56 L -74 -52" />
          <path d="M 28 -34 L 56 -56 L 74 -52" />
          <path d="M -44 -2 L -76 -4 L -90 14" />
          <path d="M 44 -2 L 76 -4 L 90 14" />
          <path d="M -38 36 L -66 56 L -72 80" />
          <path d="M 38 36 L 66 56 L 72 80" />
        </g>

        {/* Élytres recouvrant l'abdomen */}
        <path
          d="M 0 -28 C 40 -28 56 6 52 44 C 48 74 26 90 0 90 C -26 90 -48 74 -52 44 C -56 6 -40 -28 0 -28 Z"
          fill="#D99B97"
          stroke="#4A3B2D"
          strokeWidth="2.2"
        />
        <line x1="0" y1="-28" x2="0" y2="90" stroke="#4A3B2D" strokeWidth="2" />

        {/* Points caractéristiques */}
        <g fill="#304D3C">
          <circle cx="-26" cy="8" r="7.5" />
          <circle cx="26" cy="8" r="7.5" />
          <circle cx="-32" cy="40" r="8" />
          <circle cx="32" cy="40" r="8" />
          <circle cx="-16" cy="64" r="6.5" />
          <circle cx="16" cy="64" r="6.5" />
          <circle cx="0" cy="-8" r="6" />
        </g>

        {/* Pronotum (thorax) */}
        <path
          d="M -32 -28 C -30 -52 -16 -60 0 -60 C 16 -60 30 -52 32 -28 Z"
          fill="#304D3C"
          stroke="#21372A"
          strokeWidth="1.8"
        />
        <circle cx="-18" cy="-42" r="4.5" fill="#FAF7F0" />
        <circle cx="18" cy="-42" r="4.5" fill="#FAF7F0" />

        {/* Tête + 2 courtes antennes */}
        <path d="M -16 -58 C -14 -72 14 -72 16 -58 Z" fill="#21372A" />
        <path d="M -9 -68 Q -18 -82 -25 -82 M 9 -68 Q 18 -82 25 -82" fill="none" stroke="#304D3C" strokeWidth="2" strokeLinecap="round" />
      </g>

      <text x="30" y="286" fontSize="11" fontStyle="italic" fill="#5E4C3B" fontFamily="Fraunces Variable, Georgia, serif">
        Coccinelle · 6 pattes, 2 antennes, corps en 3 parties
      </text>
    </svg>
  );
};
